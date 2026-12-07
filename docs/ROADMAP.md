# Roadmap

The order in which to implement the items in [IMPROVEMENTS.md](IMPROVEMENTS.md), which explains why each one matters. Work from top to bottom. Tick a task once all its sub-tasks are done.

**Effort** (one developer, including testing): XS = a few hours, S = up to a day, M = a few days, L = one to two weeks, XL = more than two weeks.

**Definition of done:** from Phase 2 onwards, a task is ticked only when its user-facing behaviour is covered by an end-to-end test and any new logic by unit tests. The "Tests:" sub-tasks below list what each task adds, so the test suite grows with every phase.

**MVP scope:** all High Priority items and selected Medium Priority items (Phases 1–6). The remaining Medium items and all Low Priority items are post-MVP (Phases 7–8).

## MVP: High Priority

### Phase 1: Quick wins

- [ ] **Faster Local Development** (XS)
  - [ ] Run the dev server with Turbopack (`next dev --turbopack`), which compiles pages much faster than the default webpack.
  - [ ] Turn off logging of every database query by default; enable it only when debugging.
- [ ] **Submission Count** (XS)
  - [ ] Use the total from the database, not the number of rows currently loaded, so the count stays correct once the list is paginated.
- [ ] **Loading States Between Pages** (S)
  - [ ] Add skeleton placeholders for every page that loads data: analytics, submissions list and detail, admin pages, and the public form.
  - [ ] Show a loading indicator on the tab or link that was clicked until its page appears.
- [ ] **Progress Feedback on Actions** (S)
  - [ ] Publish, move to draft, archive, delete form, clear report and create form show an "in progress" message (e.g. "Publishing…"), which then changes to success or an error. Today only the builder's auto-save does this.
  - [ ] The status badge updates as soon as the button is pressed, and changes back if the request fails.
- [ ] **Form Title and Description on the Form** (S)
  - [ ] Render title and description in the builder canvas, preview and public form.
  - [ ] Make the description editable in form settings.

### Phase 2: Safety and speed

- [ ] **End-to-end Tests on Every Deploy** (L)
  - [ ] Playwright set up, with test accounts and seed data for a separate "preview" database branch. That branch's address is set only for the deploy-preview context in Netlify, and it is reset before each run.
  - [ ] Main flows: sign in, create a form, add and configure fields, publish, fill in the public form, and view the submission.
  - [ ] At least one failure path per flow (wrong password, required field left empty, invalid field setting).
  - [ ] Access rules: another user's form redirects away, admin pages are blocked for non-admins, archived forms cannot be edited.
  - [ ] Phase 1 changes: submission count updates after a new submission; publishing shows "Publishing…" then "Form published"; title and description appear on the public form; a loading placeholder appears when switching tabs.
  - [ ] Run in Chromium and Firefox, plus a mobile screen size for pages that change layout on mobile.
  - [ ] Pull requests: GitHub Actions runs the full suite against the Netlify deploy preview once it is ready; merging requires it to pass.
  - [ ] Production: a short smoke test after every deploy and every 12 hours, using a dedicated test account and a fixed published test form; anything created is prefixed and deleted at the end; failures send a notification.
  - [ ] Test credentials in GitHub secrets, never in the repository.
- [ ] **Unit Tests for Core Logic** (M)
  - [ ] Set up Vitest, running on every pull request.
  - [ ] Cover form validation, block rules, the request validation schemas, the form editing actions (add, move, duplicate, remove blocks) and the route access rules.
- [ ] **Faster Page Loads in Production** (M)
  - [ ] Measure first: record first-visit and repeat-visit load times and JavaScript size for the key pages (e.g. with Lighthouse), and repeat after each fix.
  - [ ] Serve pre-built pages (landing, sign-in) straight from Netlify's CDN. Today they are checked against the server function on every request, so even static pages wait for a cold start.
  - [ ] Run server functions in the same region as the database. Every query from a distant region adds a network round trip.
  - [ ] Check the database's auto-suspend setting. A suspended database adds its own wake-up delay to the first request.
  - [ ] Dashboard: count fields in the database instead of loading every block of every form, and cache the result.
  - [ ] Reduce JavaScript sent to the browser (the sign-in page loads about 800 KB uncompressed). Analyse the bundle first, then trim heavy client-side libraries.

### Phase 3: Visual base

- [ ] **Consistent Control Sizes** (S)
  - [ ] Tests: screenshot comparisons of the `/demo` component gallery, recorded before any visual change, so every later change shows up as a reviewed difference.
  - [ ] Use one size scale (small / medium / large) for height, padding and text across `AppButton`, `AppInput` and `AppSelect`. Today a large button is shorter than a large input or dropdown.
  - [ ] Controls that share a row use the same size. For example, the "Create form" button on the dashboard is currently larger than the search and filter fields next to it.
- [ ] **Consistent Icons** (S)
  - [ ] Define icon size and stroke in a shared constant instead of setting them on each icon.
  - [ ] Replace the standalone home icon in the app header with a product wordmark, or remove it. It duplicates existing navigation back to the forms list.
- [ ] **Clear Typographic Hierarchy** (M)
  - [ ] Define a fixed set of text styles (title, section heading, body, metadata, caption) and use only those.
  - [ ] Status badges (Draft, Published, Archived) should look lighter than the form title they sit beside. Today they compete with it.
  - [ ] Remove one-off text-size overrides scattered across components.

### Phase 4: Form builder

- [ ] **Floating Side Panels** (L)
  - [ ] Widget palette on the left of the canvas, open by default. Form and block settings on the right, closed by default.
  - [ ] Each panel has its own floating button to open it (palette: building-blocks icon; settings: sliders icon). On desktop the buttons sit just outside the canvas's top corners; on mobile they move inside the canvas.
  - [ ] Close either panel with the X button in its top corner or the `Escape` key.
  - [ ] On wide screens both panels can be open beside the canvas. When there is room for only one, opening one closes the other.
  - [ ] On mobile, panels become sliding drawers over the canvas (palette from the left, settings from the right). Both start closed on mobile so the form is visible first. Drawers close with the X button, `Escape`, or a tap outside.
  - [ ] Clicking a widget in the palette adds it below the selected block (or at the end of the form). This is the only way to add widgets on mobile; on desktop, widgets can still be dragged onto the canvas.
  - [ ] The canvas fills the remaining height of the screen and scrolls independently of the panels.
  - [ ] Tests: default panel state on desktop and mobile; opening with each button; closing with X and `Escape`; only one panel at medium width; drawers on mobile; clicking a palette widget inserts it below the selected block.
  - [ ] Tests (component): the drawer keeps focus inside while open and returns it to the button on close.
- [ ] **Block Selection Opens Its Settings** (S)
  - [ ] Clicking empty canvas, pressing `Escape`, or deleting the selected block switches the panel back to form settings (title, description, theme, submit/reset buttons).
  - [ ] The settings panel shows which block is being edited and has a clear "Form settings" link back.
  - [ ] `Escape` closes an open panel or drawer first; pressing it again deselects the block.
  - [ ] Tests: selecting a block shows its settings; clicking empty canvas, `Escape` and deleting the block return to form settings.
- [ ] **Block Controls Outside the Block** (M)
  - [ ] The drag handle sits just outside the block's left edge, and duplicate and delete sit just outside its right edge. The canvas gets side margins to fit them.
  - [ ] Controls appear when a block is hovered, selected, or focused with the keyboard.
  - [ ] Blocks are dragged only by the handle; clicking anywhere else on a block selects it. This fixes Firefox, which currently cannot tell a click from the start of a drag.
  - [ ] A small movement threshold before a drag starts, so clicking the handle doesn't trigger a drag by accident. Keyboard users can focus the handle and reorder with the arrow keys.
  - [ ] On touch screens and narrow layouts (no hover and no side space), controls appear only on the selected block, inside its top edge.
  - [ ] Tests (Chromium and Firefox): dragging by the handle reorders blocks; clicking a block selects it without dragging; keyboard reorder from the handle; duplicate and delete; controls shown on the selected block at mobile size.
- [ ] **Read-only Archived Forms** (S)
  - [ ] Tests: an archived form shows no drag handles, block controls, "+" buttons or palette insertion, and its settings cannot be changed.
- [ ] **Remember Panel Preferences** (S)
  - [ ] Saved separately for desktop and mobile layouts on each device, since the two layouts work differently.
  - [ ] Panels appear in their saved state on load without visibly jumping into place.
  - [ ] Tests: panel state survives a reload and leaving and returning to the builder, separately at desktop and mobile sizes.
  - [ ] Tests (unit): reading and writing saved panel state, including missing or corrupted saved values.
- [ ] **Inline Insertion and Command Menu** (M)
  - [ ] A "+" button appears before the first block, between blocks, and after the last block (as in Medium). Clicking it adds a block at that position.
  - [ ] The "+" opens a searchable menu of block types (as in Notion), usable with mouse or keyboard. Field types are listed first. A shortcut (`/` or `Ctrl/Cmd+K`) opens the same menu.
  - [ ] On touch screens, the "+" is always shown below the selected block.
  - [ ] Tests: "+" before, between and after blocks inserts at that position; search, arrow keys and Enter in the menu; the shortcut opens it.
  - [ ] Tests (component): the insert menu's keyboard navigation and search filtering.

### Phase 5: Polish, guidance and accounts

- [ ] **Refreshed Visual Style** (L)
  - [ ] Consistent spacing rhythm, corner radius, and use of borders vs. shadows.
  - [ ] Better contrast between surfaces (page, panels, cards), driven by the existing theme tokens.
- [ ] **Builder Onboarding** (L)
  - [ ] A welcome screen with "Start tour" and "Skip".
  - [ ] Then about five hints pointing at the real interface, in order: the canvas, the widget palette, block controls, the settings panel, and preview & publish. Each shows its position ("2 of 5") with Back, Next and Skip; `Escape` also skips.
  - [ ] The tour opens whatever panel or selection it needs to point at, and restores the user's own layout when it ends.
  - [ ] Finishing or skipping is saved to the user's account automatically, so the tour doesn't reappear on other browsers or devices. Closing the page mid-tour shows it again next time.
  - [ ] A help button (question-mark icon) in the bottom-right corner of the builder replays the tour at any time.
  - [ ] The saved state records which version of the tour was seen, so a future redesign can show an updated tour once.
  - [ ] The tour does not start automatically on archived forms.
  - [ ] Tests: the tour appears for a new user; Skip and Finish stop it reappearing after reload; closing mid-tour shows it again; the help button replays it; it does not start on archived forms.
  - [ ] Tests (component): the tour's Next, Back, Skip and `Escape` controls.
- [ ] **Builder Help** (M)
  - [ ] Tooltips explaining what each block setting does.
  - [ ] The help button grows into a small menu (replay tour, keyboard shortcuts, documentation).
- [ ] **Save and Discard Workflow** (M)
  - [ ] "Discard changes" to revert the form to its last saved version.
  - [ ] A "Last saved" timestamp in the builder.
  - [ ] Tests: discarding changes restores the last saved version; the timestamp updates after a save.
- [ ] **Undo from Notifications** (M)
  - [ ] Tests: deleting a block and pressing Undo in the notification restores it in the same position.
- [ ] **Social Sign-in** (M)
  - [ ] Google and GitHub sign-in.
  - [ ] Link a social account to an existing email/password account with the same address.
  - [ ] Tests (unit): account-linking rules. The sign-in pages show both providers; the external sign-in itself is not automated.
- [ ] **User Impersonation** (L)
  - [ ] Admins can temporarily act as any user.
  - [ ] Every impersonation session is recorded in an audit log (who, whom, when).
  - [ ] Tests: an admin can start and stop impersonating a user, the audit log records it, and a non-admin cannot start it.

## MVP: Medium Priority

### Phase 6: Form polish and field types

- [ ] **Form Spacing** (S)
  - [ ] Three options: Compact, Comfortable (default) and Spacious.
  - [ ] Set in form settings and applied the same way in the builder, preview and public form.
  - [ ] Tests: each spacing option is applied in the builder, preview and public form.
- [ ] **Show Less by Default** (M)
  - [ ] Dashboard form cards: keep the title, status and one key metric visible. "Created by" and creation date become secondary.
  - [ ] Form page header: keep the main action and Preview visible. Move less frequent actions (archive, clear report, delete) into the "more" menu. Consider showing the submission count on the Submissions tab.
  - [ ] Block settings panel: always show the basics (label, field key, required). Put validation and advanced settings in collapsible sections.
- [ ] **Better Form Themes** (M)
  - [ ] Fonts: themes currently rely on fonts installed on the respondent's device, which differ between operating systems or are missing (falling back to another font). Self-host a small set of fonts (two or three families) and give each theme one body font and one heading font.
  - [ ] Colors: every theme already passes accessibility contrast, but secondary text is almost as dark as main text, so there is little visual hierarchy, and brand colors are very dark, which looks heavy. Make secondary text visibly lighter (while still accessible), use more vivid brand colors, and use less-tinted backgrounds.
  - [ ] Add an automated contrast check for every theme so future changes can't drop below accessibility requirements.
  - [ ] Tests: the contrast check runs on every pull request; updated `/demo` screenshots reviewed for each theme.
- [ ] **More Field Types and Clearer Categories** (L)
  - [ ] New fields, most common first: date, phone, yes/no, star rating, NPS (0–10), then time and linear scale.
  - [ ] Categories: Text (short text, long text, email, URL, phone, number); Choice (radio, checkbox, dropdown, yes/no); Rating & scale (star rating, NPS, linear scale); Date & time; Layout (heading, paragraph, separator), listed last since most forms are built from fields.
  - [ ] Each new field type comes with matching analytics (e.g. NPS shows the net promoter score, not just answer counts).
  - [ ] Tests: each new field type can be added, filled in, submitted and shows in analytics.
  - [ ] Tests (unit): validation and analytics calculations for each new field type (e.g. the NPS score).

## Post-MVP: Medium Priority

### Phase 7

- [ ] **Gated Production Deploys** (S)
  - [ ] Turn off automatic publishing in Netlify. Each production build waits at its own private URL, the smoke test runs against it, and it is published only if the test passes.
- [ ] **Component Tests for Existing Components** (M)
  - [ ] React Testing Library tests for the existing `App*` and `Form*` components, focusing on behaviour: keyboard use, focus, disabled and error states.
- [ ] **Remember More Preferences** (S)
  - [ ] Selected device preview (desktop, tablet, mobile).
  - [ ] Form layout preferences.
- [ ] **Change Block Type** (M)
  - [ ] Conversions are allowed only between related types: heading ↔ paragraph; text-style fields (short text, long text, number, email, URL, password); choice fields (radio, dropdown, checkbox group).
  - [ ] Settings both types share (label, field key, placeholder, required, options) carry over. Settings specific to the old type are reset.
  - [ ] On a published form with submissions, ask for confirmation first, because changing a field's type can make earlier answers inconsistent in analytics.
  - [ ] Tests (unit): which conversions are allowed and which settings carry over. End-to-end: converting a field and confirming on a published form.
- [ ] **User Settings Page** (M)
  - [ ] Default panel visibility in the builder.
  - [ ] Replay or reset the builder onboarding.
  - [ ] App theme (light/dark) and default device preview.
  - [ ] Optionally sync builder preferences across devices by storing them on the user's account instead of in the browser.
- [ ] **Custom Themes** (XL)
  - [ ] Users can save multiple themes and apply one theme to many forms (managed from a theme library page).
  - [ ] A token editor in the builder's settings panel shows changes on the canvas instantly, without saving first.
  - [ ] "Save as custom theme" and "Reset to preset" actions. Users can only apply themes they own.
  - [ ] Theme values are validated against an allow-list before they reach a public form, and a contrast check prevents publishing an unreadable theme.
  - [ ] Store custom themes in a separate `CustomFormTheme` table (`tokens` as JSON, owned by a user), referenced from `Form.customThemeId`.
  - [ ] Do **not** add `"custom"` to the `PredefinedFormTheme` enum. `Form.theme` stays as the base preset, and the custom theme is a partial overlay on top of it.
  - [ ] Apply overrides as inline `--form-*` CSS variables on `FormThemeContainer`, which take precedence over the preset's `[data-form-theme]` styles.
- [ ] **Richer Form Analytics** (XL)
  - [ ] Filter by time range (last 7, 30 or 90 days).
  - [ ] Export analytics as CSV or PDF.
  - [ ] Compare results across multiple forms.
  - [ ] Track how long respondents take to complete a form.
  - [ ] Show where respondents are located.
  - [ ] Live updates while viewing analytics (via WebSockets or polling).

## Post-MVP: Low Priority

### Phase 8

- [ ] **Scheduling and Duplication** (M)
  - [ ] Schedule a form to publish at a specific date and time.
  - [ ] Automatically archive a form after an expiry date.
  - [ ] Duplicate a form (created as "Copy of …").
- [ ] **Advanced Validation** (M)
  - [ ] Rules that compare fields (e.g. "end date after start date").
  - [ ] Custom validation functions.
  - [ ] Server-side checks (e.g. "username already taken").
- [ ] **Design System Quality** (M)
  - [ ] Text and controls meet WCAG AA color contrast in every app and form theme.
  - [ ] Full keyboard support in dropdowns and modals (focus stays inside, `Escape` closes, type-to-search in dropdowns, focus returns to where it was), so the builder and public forms work without a mouse.
  - [ ] Keep the `/demo` component gallery until a dedicated tool such as Storybook replaces it.
- [ ] **Performance at Scale** (M)
  - [ ] Load routes and heavy components only when needed.
  - [ ] Client-side data caching (e.g. React Query) to avoid repeat requests.
  - [ ] Virtualised scrolling for long form and submission lists.
- [ ] **Form Templates** (L)
  - [ ] Built-in templates such as contact forms, surveys and registration forms.
  - [ ] Save your own forms as templates and share them.
  - [ ] A gallery for browsing templates.
- [ ] **File Upload Field** (L)
  - [ ] Single or multiple files.
  - [ ] Limits on file type and size.
  - [ ] Image previews and drag-and-drop upload.
  - [ ] Needs file storage outside the database.
- [ ] **Inline Block Editing** (L)
  - [ ] Type a heading, field label or option text directly in the block.
  - [ ] Other settings for the selected block appear in a compact toolbar above it (e.g. alignment, size, options list), with the full settings panel still available for everything else.
  - [ ] Basic formatting (bold, italic, links) in the form description, field help text and paragraphs. Stored in a structured format and rendered only from an allowed set of formatting, never as raw HTML, so it can't be used to inject scripts.
  - [ ] Validation errors stay in the settings panel or a small indicator, so the canvas keeps looking like the real form.
- [ ] **Conditional Logic** (XL)
  - [ ] Show or hide fields based on other answers.
  - [ ] Apply validation rules only under certain conditions.
  - [ ] Branch respondents to different sections.
  - [ ] Skip questions in surveys based on previous responses.
- [ ] **Layout Blocks** (XL)
  - [ ] Group block (a container that holds other blocks).
  - [ ] Column block (place blocks side by side).
  - [ ] Insert and reorder blocks inside containers.
  - [ ] Update the form data model to support nested blocks.
  - [ ] Consider merging heading, paragraph and separator into a single "Section" block at the same time.
- [ ] **Version History** (XL)
  - [ ] Browse past versions with a log of what changed.
  - [ ] Restore a previous version.
  - [ ] Compare two versions side by side.
  - [ ] Handle conflicts when two people edit the same form at once.
- [ ] **Multi-language Support** (XL)
  - [ ] Translated app interface.
  - [ ] Translations for form labels and content.
  - [ ] Right-to-left language support.
  - [ ] Locale-aware dates and numbers.
