import Foundation;
import Security;

///
/// Deployment Keychain Service Error.
///
/// Explains why the added Workers could not be saved, so the app can tell
/// the person they will need to add them again next launch.
///
/// - Since: 2.1.2
///
internal enum DeploymentKeychainServiceError: LocalizedError, Equatable {
    ///
    /// Deployment Keychain Service Error - Encoding failed.
    ///
    /// Raised when the Workers cannot be turned into the JSON payload the
    /// Keychain item stores.
    ///
    /// - Since: 2.1.2
    ///
    case encodingFailed;

    ///
    /// Deployment Keychain Service Error - Write failed.
    ///
    /// Raised when the Keychain rejects the new item, carrying the security
    /// framework status for diagnosis.
    ///
    /// - Since: 2.1.2
    ///
    case writeFailed(OSStatus);

    ///
    /// Deployment Keychain Service Error - Error description.
    ///
    /// Supplies the sentence shown after adding a Worker when the Workers
    /// could not be kept for the next launch.
    ///
    /// - Since: 2.1.2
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
/// that stays on this device.
///
/// - Since: 2.1.2
///
internal enum DeploymentKeychainService {
    ///
    /// Deployment Keychain Service - Service name.
    ///
    /// Keychain service the Workers item is filed under, scoped to the app's
    /// bundle identifier.
    ///
    /// - Since: 2.1.2
    ///
    private static let serviceName: String = "\(Bundle.main.bundleIdentifier ?? "io.cbnventures.brandedshortlinks").deployment-credentials";

    ///
    /// Deployment Keychain Service - Account name.
    ///
    /// Account of the single item that holds every added Worker, in the
    /// order they appear in the Workers list.
    ///
    /// - Since: 2.1.2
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
    /// - Since: 2.1.2
    ///
    internal static func save(_ workers: [DeploymentCredentials]) throws {
        let encoder = JSONEncoder();
        let payload: Data;

        do {
            payload = try encoder.encode(workers);
        } catch {
            throw DeploymentKeychainServiceError.encodingFailed;
        }

        let searchQuery: [CFString: Any] = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: DeploymentKeychainService.serviceName,
            kSecAttrAccount: DeploymentKeychainService.accountName,
        ];
        let updateAttributes: [CFString: Any] = [
            kSecValueData: payload,
        ];
        let updateStatus = SecItemUpdate(searchQuery as CFDictionary, updateAttributes as CFDictionary);

        if updateStatus == errSecSuccess {
            return;
        }

        let addQuery: [CFString: Any] = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: DeploymentKeychainService.serviceName,
            kSecAttrAccount: DeploymentKeychainService.accountName,
            kSecAttrLabel: "Branded Short Links",
            kSecAttrDescription: "Workers",
            kSecValueData: payload,
            kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ];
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
    /// - Since: 2.1.2
    ///
    internal static func load() -> [DeploymentCredentials] {
        let query: [CFString: Any] = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: DeploymentKeychainService.serviceName,
            kSecAttrAccount: DeploymentKeychainService.accountName,
            kSecMatchLimit: kSecMatchLimitOne,
            kSecReturnData: true,
        ];
        var result: CFTypeRef? = nil;
        let status = SecItemCopyMatching(query as CFDictionary, &result);

        guard status == errSecSuccess else {
            return [];
        }

        guard let payload = result as? Data else {
            return [];
        }

        let decoder = JSONDecoder();

        do {
            return try decoder.decode([DeploymentCredentials].self, from: payload);
        } catch {
            return [];
        }
    }

    ///
    /// Deployment Keychain Service - Delete.
    ///
    /// Removes the saved item once the last Worker is removed, so no access
    /// key outlives the list.
    ///
    /// - Since: 2.1.2
    ///
    internal static func delete() {
        let query: [CFString: Any] = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: DeploymentKeychainService.serviceName,
            kSecAttrAccount: DeploymentKeychainService.accountName,
        ];

        SecItemDelete(query as CFDictionary);
    }
}
