import SwiftUI;

///
/// Links Column View.
///
/// The shown Worker's short links as one column: a header with the Worker
/// identity button and Settings, a stats line, a search card, and one rounded
/// card of link rows with quick Copy buttons and pull-to-refresh. The iPhone
/// fills the screen with it, and the iPad uses the same column as its
/// sidebar.
///
/// - Since: 2.2.0
///
internal struct iOS_LinksColumnView: View {
    ///
    /// Links Column View - Top fade height.
    ///
    /// Height of the fade at the top of the links list, so rows soften out
    /// under the search field instead of meeting a hard edge. The list starts
    /// its content just below it.
    ///
    /// - Since: 2.2.0
    ///
    private static let topFadeHeight: CGFloat = 12;

    ///
    /// Links Column View - Bottom fade height.
    ///
    /// Height of the fade at the bottom of the links list, which runs under
    /// the home indicator so rows soften out at the screen edge instead of
    /// stopping above a band of page background.
    ///
    /// - Since: 2.2.0
    ///
    private static let bottomFadeHeight: CGFloat = 28;

    ///
    /// Links Column View - Dark selection fill.
    ///
    /// Deep lime behind the selected row on iPad in dark mode, dark enough
    /// that the white title, lime badge, and Copy button stay readable.
    ///
    /// - Since: 2.2.0
    ///
    private static let darkSelectionFill: Color = Color(red: 0x3B / 255, green: 0x5C / 255, blue: 0x0A / 255);

    ///
    /// Links Column View - Light selection fill.
    ///
    /// Pale lime behind the selected row on iPad in light mode, light enough
    /// that the black title, badge, and Copy button stay readable.
    ///
    /// - Since: 2.2.0
    ///
    private static let lightSelectionFill: Color = Color(red: 0xDD / 255, green: 0xF0 / 255, blue: 0xBC / 255);

    ///
    /// Links Column View - Color scheme.
    ///
    /// Current appearance, which picks the selected row's fill.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.colorScheme) private var colorScheme;

    ///
    /// Links Column View - Deployment store.
    ///
    /// Shared store that supplies the links, refresh state, and demo flag
    /// the list draws from.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Links Column View - Copy feedback store.
    ///
    /// Copies short links from the rows and drives the checkmark and toast
    /// that confirm it. Owned by the screen, which also plays the haptic.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject internal var copyFeedbackStore: CopyFeedbackStore;

    ///
    /// Links Column View - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Links Column View - Router.
    ///
    /// The window's link editing router, behind + and the row actions.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// Links Column View - Is edit in app dismissed.
    ///
    /// Whether the "Edit in the App" card was dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    @AppStorage(DatabaseModeNotice.editInAppDismissedKey) private var isEditInAppDismissed: Bool = false;

    ///
    /// Links Column View - Is config mode dismissed.
    ///
    /// Whether the "Editing Needs Database Mode" card was dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    @AppStorage(DatabaseModeNotice.configModeDismissedKey) private var isConfigModeDismissed: Bool = false;

    ///
    /// Links Column View - Is editing unlocked.
    ///
    /// Whether editing opens straight away, or the unlock sheet first.
    ///
    /// - Since: UNRELEASED
    ///
    private var isEditingUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// Links Column View - Database mode notice.
    ///
    /// The Database-mode card at the top of the list, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    private var databaseModeNotice: DatabaseModeNotice? {
        return DatabaseModeNoticeReader.notice(deploymentStore: self.deploymentStore, purchaseStore: self.purchaseStore, isEditInAppDismissed: self.isEditInAppDismissed, isConfigModeDismissed: self.isConfigModeDismissed);
    }

    ///
    /// Links Column View - Search text.
    ///
    /// Text typed into the search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.2.0
    ///
    @Binding internal var searchText: String;

    ///
    /// Links Column View - Selection.
    ///
    /// Selected link on iPad, where tapping a row selects it for the detail
    /// column, or nil on iPhone, where tapping a row opens its detail.
    ///
    /// - Since: 2.2.0
    ///
    internal var selection: Binding<DeploymentLink.ID?>? = nil;

    ///
    /// Links Column View - Is search focused.
    ///
    /// Focus binding the iPad Search Links command moves into the search
    /// field, or nil on iPhone.
    ///
    /// - Since: 2.2.0
    ///
    internal var isSearchFocused: FocusState<Bool>.Binding? = nil;

    ///
    /// Links Column View - Worker switcher popover.
    ///
    /// Whether the Workers list is open as a popover on the identity button
    /// on iPad, or nil on iPhone, where the screen opens it as a sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal var workerSwitcherPopover: Binding<Bool>? = nil;

    ///
    /// Links Column View - On open link.
    ///
    /// Opens a link's detail when its row is tapped on iPhone. Nil on iPad,
    /// where the list selection does that.
    ///
    /// - Since: 2.2.0
    ///
    internal var onOpenLink: ((DeploymentLink) -> Void)? = nil;

    ///
    /// Links Column View - On switch worker.
    ///
    /// Opens the Workers list from the identity button.
    ///
    /// - Since: 2.2.0
    ///
    internal let onSwitchWorker: () -> Void;

    ///
    /// Links Column View - On open settings.
    ///
    /// Opens Settings from the gear button.
    ///
    /// - Since: 2.2.0
    ///
    internal let onOpenSettings: () -> Void;

    ///
    /// Links Column View - On add worker.
    ///
    /// Opens Add Worker from the Add Worker button of the Workers popover on
    /// iPad. Unused on iPhone, where the screen owns the Workers sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal var onAddWorker: () -> Void = {};

    ///
    /// Links Column View - Visible links.
    ///
    /// Loaded links narrowed by the search text, kept in the shortcode order
    /// the store sorted them into.
    ///
    /// - Since: 2.2.0
    ///
    private var visibleLinks: [DeploymentLink] {
        return DeploymentLink.filtered(self.deploymentStore.links, matching: self.searchText);
    }

    ///
    /// Links Column View - Selection fill.
    ///
    /// Fill of the selected row on iPad for the current appearance.
    ///
    /// - Since: 2.2.0
    ///
    private var selectionFill: Color {
        return (self.colorScheme == .dark) ? iOS_LinksColumnView.darkSelectionFill : iOS_LinksColumnView.lightSelectionFill;
    }

    ///
    /// Links Column View - Body.
    ///
    /// Stacks the header, stats line, and search card over the links list,
    /// with the copy toast at the bottom.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            self.header;

            LinksStatsLine()
                .padding(.horizontal, 20)
                .padding(.top, 8);

            iOS_LinkSearchField(text: self.$searchText, isFocused: self.isSearchFocused)
                .padding(.horizontal, 16)
                .padding(.top, 16);

            self.linksList;
        }
        .background(BrandSurfaces.pageBackground.ignoresSafeArea())
        .overlay(alignment: .bottom) {
            if let toastMessage = self.copyFeedbackStore.toastMessage {
                CopiedToastView(message: toastMessage)
                    .padding(.horizontal, 24)
                    .padding(.bottom, 16)
                    .transition(.move(edge: .bottom).combined(with: .opacity));
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.85), value: self.copyFeedbackStore.toastMessage);
    }

    ///
    /// Links Column View - Header.
    ///
    /// Worker identity button on the leading side, which opens the Workers
    /// list, and the round Settings button on the trailing side.
    ///
    /// - Since: 2.2.0
    ///
    private var header: some View {
        HStack(spacing: 12) {
            Button {
                self.onSwitchWorker();
            } label: {
                WorkerIdentityLabel(title: self.deploymentStore.workerTitle)
                    .contentShape(Rectangle());
            }
            .buttonStyle(.plain)
            .accessibilityLabel(Text(verbatim: self.deploymentStore.workerTitle))
            .accessibilityHint("Switch Workers")
            .accessibilityIdentifier("worker_switcher_button")
            .workerSwitcherPopover(self.workerSwitcherPopover, deploymentStore: self.deploymentStore, onAddWorker: self.onAddWorker);

            Spacer(minLength: 8);

            if self.deploymentStore.canEditLinks, let router = self.router {
                Button {
                    router.newLink(isUnlocked: self.isEditingUnlocked, sessionID: self.deploymentStore.sessionID);
                } label: {
                    Image(systemName: "plus")
                        .font(.title3.weight(.medium))
                        .foregroundStyle(.primary)
                        .frame(width: 40, height: 40)
                        .background(
                            Circle()
                                .fill(BrandSurfaces.cardBackground)
                        )
                        .contentShape(Circle());
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Add Link")
                .accessibilityIdentifier("add_link_button");
            }

            Button {
                self.onOpenSettings();
            } label: {
                Image(systemName: "gearshape")
                    .font(.title3.weight(.medium))
                    .foregroundStyle(.primary)
                    .frame(width: 40, height: 40)
                    .background(
                        Circle()
                            .fill(BrandSurfaces.cardBackground)
                    )
                    .contentShape(Circle());
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Settings")
            .accessibilityIdentifier("settings_button");
        }
        .padding(.leading, 18)
        .padding(.trailing, 16)
        .padding(.top, 8);
    }

    ///
    /// Links Column View - Links list.
    ///
    /// Demo and refresh notices, then one card of link rows divided by
    /// hairlines, with the empty, loading, and no-results states drawn on
    /// top.
    ///
    /// - Since: 2.2.0
    ///
    private var linksList: some View {
        self.selectableList
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .listSectionSpacing(12)
            .contentMargins(.top, iOS_LinksColumnView.topFadeHeight, for: .scrollContent)
            .contentMargins(.bottom, 72, for: .scrollContent)
            .scrollDismissesKeyboard(.immediately)
            .refreshable {
                await self.deploymentStore.refresh();
            }
            .overlay {
                if !self.deploymentStore.hasLoadedLinks {
                    self.placeholder;
                }
            }
            .mask {
                VStack(spacing: 0) {
                    LinearGradient(colors: [.clear, .black], startPoint: .top, endPoint: .bottom)
                        .frame(height: iOS_LinksColumnView.topFadeHeight);

                    Rectangle();

                    LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom)
                        .frame(height: iOS_LinksColumnView.bottomFadeHeight);
                };
            }
            .ignoresSafeArea(.container, edges: .bottom);
    }

    ///
    /// Links Column View - Selectable list.
    ///
    /// List bound to the selection on iPad, tinted so the system selection
    /// draws the selection fill, or a plain list on iPhone.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var selectableList: some View {
        if let selection = self.selection {
            List(selection: selection) {
                self.listContent;
            }
            .tint(self.selectionFill);
        } else {
            List {
                self.listContent;
            };
        }
    }

    ///
    /// Links Column View - List content.
    ///
    /// Demo and refresh notices, then the link rows or the in-list
    /// placeholder.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var listContent: some View {
        if self.deploymentStore.isDemo {
            Section {
                DemoModeBanner {
                    self.deploymentStore.exitDemo();
                }
                .noticeRowStyle();
            }
        }

        if let databaseModeNotice = self.databaseModeNotice, self.deploymentStore.hasLoadedLinks {
            Section {
                DatabaseModeNoticeView(
                    notice: databaseModeNotice,
                    rescanButtonTitle: iOS_AccessKeyRescan.buttonTitle,
                    isRescanAvailable: iOS_AccessKeyRescan.isAvailable
                )
                .noticeRowStyle();
            }
        }

        if self.deploymentStore.hasLoadedLinks, !self.deploymentStore.isKeyChanged, let refreshIssue = self.deploymentStore.refreshIssue {
            Section {
                RefreshIssueBanner(message: refreshIssue) {
                    Task {
                        await self.deploymentStore.refresh();
                    };
                }
                .noticeRowStyle();
            }
        }

        if !self.visibleLinks.isEmpty {
            Section {
                ForEach(self.visibleLinks) { link in
                    self.row(for: link);
                }
            }
        } else if self.deploymentStore.hasLoadedLinks {
            Section {
                self.placeholder
                    .frame(maxWidth: .infinity)
                    .padding(.top, 32)
                    .noticeRowStyle();
            }
        }
    }

    ///
    /// Links Column View - Placeholder.
    ///
    /// Loading, failed-load, no-links, or no-results state. It floats over
    /// the empty list before the first load, and sits in the list under the
    /// notices afterward so it never covers them.
    ///
    /// - Since: 2.2.0
    ///
    private var placeholder: some View {
        iOS_LinksPlaceholderView(searchText: self.searchText, visibleLinkCount: self.visibleLinks.count) {
            self.searchText = "";
        };
    }

    ///
    /// Links Column View - Row.
    ///
    /// One link row: tapping it opens or selects the detail, the Copy button
    /// copies the short link, and a long press shows the full set of actions.
    ///
    /// - Parameter link: Link.
    ///
    /// - Returns: The configured row.
    ///
    /// - Since: 2.2.0
    ///
    private func row(for link: DeploymentLink) -> some View {
        let isCopied = self.copyFeedbackStore.copiedLinkID == link.id;
        let isSelected = self.selection?.wrappedValue == link.id;
        let rowBackground = (isSelected) ? self.selectionFill : BrandSurfaces.cardBackground;
        var onOpen: (() -> Void)? = nil;

        if let onOpenLink = self.onOpenLink {
            onOpen = {
                onOpenLink(link);
            };
        }

        return LinkRowView(
            link: link,
            isCopied: isCopied,
            isSelected: isSelected,
            copyButtonSide: 42,
            onCopy: {
                self.copyFeedbackStore.copyShortLink(link);
            },
            onOpen: onOpen
        )
        .alignmentGuide(.listRowSeparatorTrailing) { dimensions in
            return dimensions[.trailing];
        }
        .listRowBackground(rowBackground)
        .listRowInsets(EdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 16))
        .tag(link.id)
        .swipeActions(edge: .trailing) {
            if self.deploymentStore.canEditLinks, link.isEditable, let router = self.router {
                Button("Delete", role: .destructive) {
                    router.delete(link, isUnlocked: self.isEditingUnlocked, sessionID: self.deploymentStore.sessionID);
                };
            }
        }
        .contextMenu {
            LinkContextMenuItems(
                link: link,
                onCopyShortLink: {
                    self.copyFeedbackStore.copyShortLink(link);
                },
                shareItem: { brandedURL in
                    iOS_ShareButton(url: brandedURL, presentationDelay: .milliseconds(350)) {
                        Label("Share Short Link", systemImage: "square.and.arrow.up");
                    };
                }
            );

            iOS_LinkEditingMenuItems(link: link);
        };
    }
}

extension View {
    ///
    /// View - Notice row style.
    ///
    /// Lets a notice card sit in the list on its own, without the row
    /// background or insets, and keeps it out of the iPad selection.
    ///
    /// - Returns: The configured row.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func noticeRowStyle() -> some View {
        return self
            .listRowBackground(Color.clear)
            .listRowInsets(EdgeInsets())
            .listRowSeparator(.hidden)
            .selectionDisabled();
    }

    ///
    /// View - Worker switcher popover.
    ///
    /// Opens the Workers list as a popover on the identity button when a
    /// popover binding is given, as on iPad, and leaves the button untouched
    /// otherwise.
    ///
    /// - Parameters:
    ///   - isPresented: Is presented.
    ///   - deploymentStore: Deployment store.
    ///   - onAddWorker: On add worker.
    ///
    /// - Returns: The configured button.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func workerSwitcherPopover(_ isPresented: Binding<Bool>?, deploymentStore: DeploymentStore, onAddWorker: @escaping () -> Void) -> some View {
        if let isPresented {
            self
                .popover(isPresented: isPresented) {
                    iOS_WorkerSwitcherView {
                        isPresented.wrappedValue = false;
                        onAddWorker();
                    }
                    .environmentObject(deploymentStore)
                    .frame(minWidth: 360, minHeight: 320);
                };
        } else {
            self;
        }
    }
}
