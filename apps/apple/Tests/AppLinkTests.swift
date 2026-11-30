import Foundation;
import Testing;

@testable import BSL;

///
/// App Link Tests.
///
/// Covers the bsl links the app opens from the Camera app, a scanned QR code,
/// or a pasted link, and what opening them does to the store and Add Worker.
///
/// - Since: 2.2.0
///
@MainActor
internal struct AppLinkTests {
    ///
    /// App Link Tests - Reads an add worker link.
    ///
    /// The link the CLI prints must fill every field, with percent-encoded
    /// values decoded and the access key's case kept.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func readsAddWorkerLink() {
        let appLink = AppLink.parse(text: "bsl://add-worker?url=go.example.com&username=jane&key=FGH1-JKM2%2BNPQ3");
        let expectedLink = AddWorkerLink(deploymentAddress: "go.example.com", username: "jane", accessKey: "FGH1-JKM2+NPQ3");

        #expect(appLink == .addWorker(expectedLink));
    }

    ///
    /// App Link Tests - Round trips a built link.
    ///
    /// A link built from awkward values must read back to the same values,
    /// so the format lives in one place.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func roundTripsBuiltLink() throws {
        let builtURL = try #require(AppLink.addWorkerURL(deploymentAddress: "go.example.com", username: "jane.doe", accessKey: "bsl_a+b/c=d&e"));
        let expectedLink = AddWorkerLink(deploymentAddress: "go.example.com", username: "jane.doe", accessKey: "bsl_a+b/c=d&e");

        #expect(AppLink.parse(url: builtURL) == .addWorker(expectedLink));
    }

    ///
    /// App Link Tests - Normalizes the worker address.
    ///
    /// An address with an HTTPS scheme or capitals must become the bare
    /// lowercase domain Step 1 expects.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func normalizesWorkerAddress() {
        let appLink = AppLink.parse(text: "  BSL://Add-Worker?url=https%3A%2F%2FGo.Example.com&username=jane&key=abc \n");
        let expectedLink = AddWorkerLink(deploymentAddress: "go.example.com", username: "jane", accessKey: "abc");

        #expect(appLink == .addWorker(expectedLink));
    }

    ///
    /// App Link Tests - Rejects other schemes and hosts.
    ///
    /// Web links, other schemes, and unknown bsl hosts must never be taken
    /// for a setup link.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func rejectsOtherSchemesAndHosts() {
        let rejectedTexts = [
            "https://add-worker?url=go.example.com&username=jane&key=abc",
            "bslx://add-worker?url=go.example.com&username=jane&key=abc",
            "bsl://add-workers?url=go.example.com&username=jane&key=abc",
            "bsl://worker?url=go.example.com&username=jane&key=abc",
            "bsl://add-worker/extra?url=go.example.com&username=jane&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane&key=abc#top",
            "go.example.com",
            "",
        ];

        for rejectedText in rejectedTexts {
            #expect(AppLink.parse(text: rejectedText) == nil, "\(rejectedText)");
        }
    }

    ///
    /// App Link Tests - Rejects missing fields.
    ///
    /// A link missing, emptying, or repeating a field must be refused rather
    /// than open Step 2 half filled.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func rejectsMissingFields() {
        let rejectedTexts = [
            "bsl://add-worker",
            "bsl://add-worker?username=jane&key=abc",
            "bsl://add-worker?url=go.example.com&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane",
            "bsl://add-worker?url=go.example.com&username=%20&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane&key=",
            "bsl://add-worker?url=go.example.com&username=jane&key=abc&key=def",
        ];

        for rejectedText in rejectedTexts {
            #expect(AppLink.parse(text: rejectedText) == nil, "\(rejectedText)");
        }
    }

    ///
    /// App Link Tests - Rejects addresses that can't use HTTPS.
    ///
    /// Plain HTTP, other schemes, and hosts that aren't domains must be
    /// refused, because the app only talks to a Worker over HTTPS.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func rejectsAddressesWithoutHTTPS() {
        let rejectedTexts = [
            "bsl://add-worker?url=http%3A%2F%2Fgo.example.com&username=jane&key=abc",
            "bsl://add-worker?url=ftp%3A%2F%2Fgo.example.com&username=jane&key=abc",
            "bsl://add-worker?url=go_example!.com&username=jane&key=abc",
        ];

        for rejectedText in rejectedTexts {
            #expect(AppLink.parse(text: rejectedText) == nil, "\(rejectedText)");
        }
    }

    ///
    /// App Link Tests - Reads the demo link.
    ///
    /// Exactly bsl://demo must start the demo for App Review.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func readsDemoLink() {
        #expect(AppLink.parse(text: "bsl://demo") == .demo);
        #expect(AppLink.parse(text: "BSL://DEMO") == .demo);
    }

    ///
    /// App Link Tests - Rejects demo variants.
    ///
    /// A demo link with a path, query, fragment, port, or a different host
    /// must be refused.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func rejectsDemoVariants() {
        let rejectedTexts = [
            "bsl://demo/",
            "bsl://demo/start",
            "bsl://demo?start=1",
            "bsl://demo#top",
            "bsl://demo:80",
            "bsl://user@demo",
            "bsl://demos",
            "bsl:demo",
            "https://demo",
        ];

        for rejectedText in rejectedTexts {
            #expect(AppLink.parse(text: rejectedText) == nil, "\(rejectedText)");
        }
    }

    ///
    /// App Link Tests - Opening the demo link shows the demo.
    ///
    /// The demo link must load the sample deployment like Try the Demo.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func openingDemoLinkShowsDemo() {
        let deploymentStore = DeploymentStore();

        deploymentStore.open(.demo);

        #expect(deploymentStore.isDemo);
        #expect(deploymentStore.hasLoadedLinks);
    }

    ///
    /// App Link Tests - Opening an add worker link waits for Add Worker.
    ///
    /// The details must wait on the store until an Add Worker screen takes
    /// them, and nothing is added before the person taps Add Worker.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func openingAddWorkerLinkWaitsForAddWorker() {
        let deploymentStore = DeploymentStore();
        let addWorkerLink = AddWorkerLink(deploymentAddress: "go.example.com", username: "jane", accessKey: "abc");

        deploymentStore.open(.addWorker(addWorkerLink));

        #expect(deploymentStore.pendingAddWorkerLink == addWorkerLink);
        #expect(deploymentStore.workers.isEmpty);
        #expect(deploymentStore.hasNoWorker);
    }

    ///
    /// App Link Tests - Applying a link opens Step 2.
    ///
    /// The welcome screen must stack Step 1 under Step 2 so Back lands on
    /// the Worker URL, while a sheet that starts on Step 1 only adds Step 2.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func applyingLinkOpensStepTwo() {
        let addWorkerLink = AddWorkerLink(deploymentAddress: "go.example.com", username: "jane", accessKey: "abc");
        let welcomeModel = AddWorkerFlowModel();
        let sheetModel = AddWorkerFlowModel();

        welcomeModel.apply(addWorkerLink, opensAddressFirst: true);
        sheetModel.apply(addWorkerLink, opensAddressFirst: false);

        #expect(welcomeModel.path == [.address, .access]);
        #expect(sheetModel.path == [.access]);
        #expect(sheetModel.deploymentAddress == "go.example.com");
        #expect(sheetModel.username == "jane");
        #expect(sheetModel.accessKey == "abc");
        #expect(sheetModel.canSubmit);
    }
}
