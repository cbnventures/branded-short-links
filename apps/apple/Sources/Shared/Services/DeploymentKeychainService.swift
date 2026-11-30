import Foundation;
import Security;

///
/// Deployment Keychain Service Error.
///
/// Explains why the added Workers could not be saved, so the app can tell
/// the person they will need to add them again next launch.
///
/// - Since: 2.2.0
///
internal enum DeploymentKeychainServiceError: LocalizedError, Equatable {
    ///
    /// Deployment Keychain Service Error - Encoding failed.
    ///
    /// Raised when the Workers cannot be turned into the JSON payload the
    /// Keychain item stores.
    ///
    /// - Since: 2.2.0
    ///
    case encodingFailed;

    ///
    /// Deployment Keychain Service Error - Write failed.
    ///
    /// Raised when the Keychain rejects the new item, carrying the security
    /// framework status for diagnosis.
    ///
    /// - Since: 2.2.0
    ///
    case writeFailed(OSStatus);

    ///
    /// Deployment Keychain Service Error - Error description.
    ///
    /// Supplies the sentence shown after adding a Worker when the Workers
    /// could not be kept for the next launch.
    ///
    /// - Since: 2.2.0
    ///
    internal var errorDescription: String? {
        switch self {
            case .encodingFailed:
                return "Your Workers couldn't be prepared for the Keychain, so you'll need to add them again next time.";
            case .writeFailed(let status):
                return "Your Workers couldn't be saved to the Keychain (\(status)), so you'll need to add them again next time.";
        }
    }
}

///
/// Deployment Keychain Service.
///
/// Saves, reads, and deletes the added Workers as one generic password item
/// that iCloud Keychain syncs to the person's other iPhones, iPads, and Macs.
///
/// - Since: 2.2.0
///
internal enum DeploymentKeychainService {
    ///
    /// Deployment Keychain Service - Service name.
    ///
    /// Keychain service the Workers item is filed under, scoped to the app's
    /// bundle identifier.
    ///
    /// - Since: 2.2.0
    ///
    private static let serviceName: String = "\(Bundle.main.bundleIdentifier ?? "io.cbnventures.brandedshortlinks").deployment-credentials";

    ///
    /// Deployment Keychain Service - Account name.
    ///
    /// Account of the single item that holds every added Worker, in the
    /// order they appear in the Workers list.
    ///
    /// - Since: 2.2.0
    ///
    private static let accountName: String = "workers";

    ///
    /// Deployment Keychain Service - Save.
    ///
    /// Stores the Workers as a JSON array, updating the existing item when
    /// there is one so the saved list always matches the app's list.
    ///
    /// - Parameter workers: Workers.
    ///
    /// - Throws: A Keychain service error when the item cannot be written.
    ///
    /// - Since: 2.2.0
    ///
    internal static func save(_ workers: [DeploymentCredentials]) throws {
        let encoder = JSONEncoder();
        let payload: Data;

        do {
            payload = try encoder.encode(workers);
        } catch {
            throw DeploymentKeychainServiceError.encodingFailed;
        }

        let searchQuery = DeploymentKeychainService.itemQuery(synchronizable: kCFBooleanTrue as Any);
        let updateAttributes: [CFString: Any] = [
            kSecValueData: payload,
        ];
        let updateStatus = SecItemUpdate(searchQuery as CFDictionary, updateAttributes as CFDictionary);

        if updateStatus == errSecSuccess {
            return;
        }

        var addQuery = searchQuery;

        addQuery[kSecAttrLabel] = "Branded Short Links";
        addQuery[kSecAttrDescription] = "Workers";
        addQuery[kSecValueData] = payload;
        addQuery[kSecAttrAccessible] = kSecAttrAccessibleAfterFirstUnlock;

        let addStatus = SecItemAdd(addQuery as CFDictionary, nil);

        guard addStatus == errSecSuccess else {
            throw DeploymentKeychainServiceError.writeFailed(addStatus);
        }
    }

    ///
    /// Deployment Keychain Service - Load.
    ///
    /// Reads the saved Workers at launch. A missing, locked, or unreadable
    /// item returns an empty list, which shows the Add Worker screen.
    ///
    /// - Returns: The saved Workers, or an empty list when none can be read.
    ///
    /// - Since: 2.2.0
    ///
    internal static func load() -> [DeploymentCredentials] {
        return DeploymentKeychainService.loadIfReadable() ?? [];
    }

    ///
    /// Deployment Keychain Service - Load if readable.
    ///
    /// Reads the Workers synced through iCloud Keychain. A list saved by an
    /// earlier build that stayed on this device is moved to the synced item
    /// first. A missing item returns an empty list.
    ///
    /// - Returns: The saved Workers, or nil when the Keychain could not be read.
    ///
    /// - Since: 2.2.0
    ///
    internal static func loadIfReadable() -> [DeploymentCredentials]? {
        DeploymentKeychainService.moveDeviceOnlyItem();

        return DeploymentKeychainService.read(synchronizable: kCFBooleanTrue as Any);
    }

    ///
    /// Deployment Keychain Service - Delete.
    ///
    /// Removes the saved item once the last Worker is removed, on this device
    /// and, through iCloud Keychain, on the person's other devices, so no
    /// access key outlives the list.
    ///
    /// - Since: 2.2.0
    ///
    internal static func delete() {
        let query = DeploymentKeychainService.itemQuery(synchronizable: kSecAttrSynchronizableAny);

        SecItemDelete(query as CFDictionary);
    }

    ///
    /// Deployment Keychain Service - Item query.
    ///
    /// Base query for the Workers item in the data protection keychain, the
    /// one iCloud Keychain syncs on both iOS and macOS.
    ///
    /// - Parameter synchronizable: Synchronizable.
    ///
    /// - Returns: The query.
    ///
    /// - Since: 2.2.0
    ///
    private static func itemQuery(synchronizable: Any) -> [CFString: Any] {
        return [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: DeploymentKeychainService.serviceName,
            kSecAttrAccount: DeploymentKeychainService.accountName,
            kSecAttrSynchronizable: synchronizable,
            kSecUseDataProtectionKeychain: true,
        ];
    }

    ///
    /// Deployment Keychain Service - Read.
    ///
    /// Decodes one Workers item. A missing item is an empty list, and any
    /// other failure is nil so the caller keeps what it already shows.
    ///
    /// - Parameter synchronizable: Synchronizable.
    ///
    /// - Returns: The Workers, or nil when the item could not be read.
    ///
    /// - Since: 2.2.0
    ///
    private static func read(synchronizable: Any) -> [DeploymentCredentials]? {
        var query = DeploymentKeychainService.itemQuery(synchronizable: synchronizable);

        query[kSecMatchLimit] = kSecMatchLimitOne;
        query[kSecReturnData] = true;

        var result: CFTypeRef? = nil;
        let status = SecItemCopyMatching(query as CFDictionary, &result);

        if status == errSecItemNotFound {
            return [];
        }

        guard status == errSecSuccess, let payload = result as? Data else {
            return nil;
        }

        let decoder = JSONDecoder();

        do {
            return try decoder.decode([DeploymentCredentials].self, from: payload);
        } catch {
            return nil;
        }
    }

    ///
    /// Deployment Keychain Service - Move device only item.
    ///
    /// Copies a list saved before iCloud Keychain sync into the synced item,
    /// then deletes the device-only copy. The copy stays when the synced item
    /// cannot be written, so nothing is lost.
    ///
    /// - Since: 2.2.0
    ///
    private static func moveDeviceOnlyItem() {
        guard let deviceOnlyWorkers = DeploymentKeychainService.read(synchronizable: kCFBooleanFalse as Any), !deviceOnlyWorkers.isEmpty else {
            return;
        }

        do {
            try DeploymentKeychainService.save(deviceOnlyWorkers);
        } catch {
            return;
        }

        let deviceOnlyQuery = DeploymentKeychainService.itemQuery(synchronizable: kCFBooleanFalse as Any);

        SecItemDelete(deviceOnlyQuery as CFDictionary);
    }
}
