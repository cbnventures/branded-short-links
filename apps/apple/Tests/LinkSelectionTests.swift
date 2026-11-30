import Foundation;
import Testing;

@testable import BSL;

///
/// Link Selection Tests.
///
/// Checks the iPad split view's selection rules: keeping a loaded link,
/// falling back to the first one, following a search, and starting over
/// when another Worker is picked.
///
/// - Since: 2.2.0
///
@MainActor
internal struct LinkSelectionTests {
    ///
    /// Link Selection Tests - Sample links.
    ///
    /// Demo sample links in shortcode order, the same list the store shows
    /// after loading the demo.
    ///
    /// - Since: 2.2.0
    ///
    private static var sampleLinks: [DeploymentLink] {
        return DeploymentLink.sortedByShortcode(DemoDeploymentService.response.links);
    }

    ///
    /// Link Selection Tests - Selects the first link on first load.
    ///
    /// With nothing selected yet, the first loaded link is picked so the
    /// detail column is never empty.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func selectsFirstLinkOnFirstLoad() throws {
        let links = LinkSelectionTests.sampleLinks;
        let firstLink = try #require(links.first);

        #expect(LinkSelection.resolved(nil, in: links) == firstLink.id);
    }

    ///
    /// Link Selection Tests - Keeps a loaded link.
    ///
    /// A selected link that is still loaded after a refresh stays selected.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func keepsLoadedLink() {
        let links = LinkSelectionTests.sampleLinks;

        #expect(LinkSelection.resolved("/github", in: links) == "/github");
    }

    ///
    /// Link Selection Tests - Falls back when the link is gone.
    ///
    /// A selected link that disappears falls back to the first link, and no
    /// links at all leaves nothing selected.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func fallsBackWhenLinkIsGone() throws {
        let links = LinkSelectionTests.sampleLinks;
        let firstLink = try #require(links.first);

        #expect(LinkSelection.resolved("/removed", in: links) == firstLink.id);
        #expect(LinkSelection.resolved("/github", in: []) == nil);
    }

    ///
    /// Link Selection Tests - Follows the search.
    ///
    /// A link the search hides gives way to the first match, and a search
    /// with no matches keeps the current selection.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func followsSearch() {
        let links = LinkSelectionTests.sampleLinks;
        let gitLinks = DeploymentLink.filtered(links, matching: "git");
        let noLinks = DeploymentLink.filtered(links, matching: "no-such-link");

        #expect(LinkSelection.resolved("/docs", in: links, visibleLinks: gitLinks) == "/github");
        #expect(LinkSelection.resolved("/releases", in: links, visibleLinks: gitLinks) == "/releases");
        #expect(LinkSelection.resolved("/docs", in: links, visibleLinks: noLinks) == "/docs");
    }

    ///
    /// Link Selection Tests - Clears on worker switch.
    ///
    /// Picking another Worker drops the old shortcode even when the new
    /// Worker has the same one, then its first link is picked once loaded.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func clearsOnWorkerSwitch() throws {
        let secondWorker = try #require(ScreenshotScene.fakeWorkers.last);
        let secondWorkerLinks = DeploymentLink.sortedByShortcode(ScreenshotScene.response(for: secondWorker).links);
        let secondWorkerFirstLink = try #require(secondWorkerLinks.first);
        let selectionWhileLoading = LinkSelection.afterWorkerSwitch(links: []);
        let selectionWhenLoaded = LinkSelection.afterWorkerSwitch(links: secondWorkerLinks);

        #expect(secondWorkerLinks.contains { link in link.id == "/github" });
        #expect(selectionWhileLoading == nil);
        #expect(selectionWhenLoaded == secondWorkerFirstLink.id);
        #expect(selectionWhenLoaded != "/github");
        #expect(LinkSelection.resolved(selectionWhileLoading, in: secondWorkerLinks) == secondWorkerFirstLink.id);
    }

    ///
    /// Link Selection Tests - Builds the copy payload.
    ///
    /// The system Copy command gets the selected short link, or nothing when
    /// no link is selected.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func buildsCopyPayload() {
        #expect(LinkSelection.copyPayload(brandedURL: "https://go.example.com/github") == ["https://go.example.com/github"]);
        #expect(LinkSelection.copyPayload(brandedURL: nil).isEmpty);
    }

    ///
    /// Link Selection Tests - Maps worker shortcuts.
    ///
    /// ⌘1 through ⌘9 pick the Workers in list order, and numbers past the
    /// added Workers or outside 1 to 9 pick nothing.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func mapsWorkerShortcuts() {
        #expect(LinkSelection.workerShortcutIndex(number: 1, workerCount: 3) == 0);
        #expect(LinkSelection.workerShortcutIndex(number: 3, workerCount: 3) == 2);
        #expect(LinkSelection.workerShortcutIndex(number: 4, workerCount: 3) == nil);
        #expect(LinkSelection.workerShortcutIndex(number: 0, workerCount: 3) == nil);
        #expect(LinkSelection.workerShortcutIndex(number: 10, workerCount: 12) == nil);
    }

    ///
    /// Link Selection Tests - Titles the short link.
    ///
    /// Link rows and the welcome screen's sample rows show the path alone,
    /// falling back to the short link without its scheme when a link has no
    /// shortcode.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func titlesShortLink() {
        let link = DeploymentLink(shortcode: "/github", httpResponse: 301, redirectURL: "https://github.com/cbnventures", brandedURL: "https://go.example.com/github");
        let rootLink = DeploymentLink(shortcode: "", httpResponse: 301, redirectURL: "https://github.com/cbnventures", brandedURL: "https://go.example.com/");

        #expect(link.displayTitle == "/github");
        #expect(rootLink.displayTitle == "go.example.com");
    }

    ///
    /// Link Selection Tests - Detects add worker input.
    ///
    /// The Add Worker form sheet holds on to its input once any field has
    /// text, and whitespace alone does not count.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func detectsAddWorkerInput() {
        let model = AddWorkerFlowModel();

        #expect(!model.hasInput);

        model.deploymentAddress = "   ";

        #expect(!model.hasInput);

        model.username = "jane";

        #expect(model.hasInput);
    }
}
