# Future Improvements

A backlog of planned improvements, grouped by priority and then by area. Each entry states what should change and why it matters, followed by the specific work involved.

**Priority**

- **High Priority**: noticeable gaps in quality, speed or usability that affect most users today.
- **Medium Priority**: valuable additions that build on what already exists.
- **Low Priority**: larger features and long-term investments.

**Effort** (rough size for one developer, including testing)

| Size | Meaning |
|---|---|
| **XS** | A few hours |
| **S** | Up to a day |
| **M** | A few days |
| **L** | One to two weeks |
| **XL** | More than two weeks, or several features bundled together |

## High Priority

### Performance & Reliability

The deployed app is slow on first load, and nothing checks that it still works after a deploy. These items fix the measured causes and add automated checks so later work doesn't break existing flows.

Once the test setup below is in place, every later feature or improvement is done only when its user-facing behaviour is covered by an end-to-end test and any new logic by unit tests, so coverage grows with each release instead of being added in one large effort later.

- **Faster Page Loads in Production** (Effort: M): Reduce the long waits on first visits.
  - Today, the first request after a quiet period takes 5–9 seconds while the server function starts up. Later requests take about 1 second.
  - Measure first: record first-visit and repeat-visit load times and JavaScript size for the key pages (e.g. with Lighthouse), and repeat after each fix.
  - Serve pre-built pages (landing, sign-in) straight from Netlify's CDN. Today they are checked against the server function on every request, so even static pages wait for a cold start.
  - Run server functions in the same region as the database. Every query from a distant region adds a network round trip.
  - Check the database's auto-suspend setting. A suspended database adds its own wake-up delay to the first request.
  - Dashboard: count fields in the database instead of loading every block of every form, and cache the result.
  - Reduce JavaScript sent to the browser (the sign-in page loads about 800 KB uncompressed). Analyse the bundle first, then trim heavy client-side libraries.
- **Faster Local Development** (Effort: XS): Shorten the wait when opening a page in development.
  - Run the dev server with Turbopack (`next dev --turbopack`), which compiles pages much faster than the default webpack.
  - Turn off logging of every database query by default; enable it only when debugging.
- **End-to-end Tests on Every Deploy** (Effort: L): Automatically check the main user flows in a real browser. Today the app has no automated tests at all.
  - Main flows with Playwright: sign in, create a form, add and configure fields, publish, fill in the public form, and view the submission.
  - At least one failure path per flow, e.g. wrong password, a required field left empty on the public form, an invalid field setting in the builder.
  - Access rules: a user cannot open another user's form, a non-admin cannot open admin pages, and archived forms cannot be edited. These protect user data, so a silent break here matters most.
  - Run in Chromium and Firefox (the builder's drag bug is Firefox-only), and at a mobile screen size for pages that change layout on mobile.
  - Pull requests: once Netlify finishes the deploy preview, GitHub Actions runs the full suite against the preview's URL. The pull request cannot be merged until it passes.
  - Production: a short smoke test runs after every deploy and every 12 hours, to catch broken deploys and platform or database outages. A failure sends a notification, and the previous deploy can be republished in one click.
  - Production runs use a dedicated test account and a fixed published test form. Anything they create is clearly prefixed and deleted at the end, so real data and analytics stay clean.
  - Deploy previews use a separate database branch (one long-lived "preview" branch, reset with seed data before each run), set only for the deploy-preview context in Netlify, so tests never write to production data.
  - Runs on GitHub Actions (free for this public repository). Test credentials live in GitHub secrets, never in the repository.
- **Unit Tests for Core Logic** (Effort: M): Fast tests for the rules that decide whether a form saves correctly and who can open what.
  - Set up Vitest, running on every pull request alongside the end-to-end tests.
  - Cover form validation, block rules (which blocks count as fields, when changes clear existing answers), the request validation schemas, the form editing actions (add, move, duplicate, remove blocks) and the route access rules.
  - New logic added by later features (e.g. block type conversion, saved panel preferences) comes with its own unit tests.
  - No snapshot tests of rendered output, and no coverage-percentage target: they break on harmless changes and say little about which behaviour is actually protected.

### Design & Visual Consistency

The interface has small inconsistencies in sizing, icons and typography that add up to a dated, unpolished look. These items establish shared rules so every screen looks like part of the same product.

- **Consistent Control Sizes** (Effort: S): Buttons, text inputs and dropdowns placed side by side should be the same height.
  - Use one size scale (small / medium / large) for height, padding and text across `AppButton`, `AppInput` and `AppSelect`. Today a large button is shorter than a large input or dropdown.
  - Controls that share a row use the same size. For example, the "Create form" button on the dashboard is currently larger than the search and filter fields next to it.
- **Consistent Icons** (Effort: S): Icons in the same area should share one size and one stroke width.
  - Define icon size and stroke in a shared constant instead of setting them on each icon.
  - Replace the standalone home icon in the app header with a product wordmark, or remove it. It duplicates existing navigation back to the forms list.
- **Clear Typographic Hierarchy** (Effort: M): Text size and weight should reflect importance.
  - Define a fixed set of text styles (title, section heading, body, metadata, caption) and use only those.
  - Status badges (Draft, Published, Archived) should look lighter than the form title they sit beside. Today they compete with it.
  - Remove one-off text-size overrides scattered across components.
- **Refreshed Visual Style** (Effort: L): Update the overall look so it feels current.
  - Consistent spacing rhythm, corner radius, and use of borders vs. shadows.
  - Better contrast between surfaces (page, panels, cards), driven by the existing theme tokens.

### Form Builder

The builder currently uses two permanent sidebars and drag-and-drop for every action, which takes up space and is hard to use precisely. These items follow a "do more with less" approach: the canvas stays central, and tools appear only where and when they are needed.

- **Floating Side Panels** (Effort: L): Replace the two sidebars at the screen edges with two panels attached to the sides of the form canvas, so tools stay close to the form on any screen size.
  - Widget palette on the left of the canvas, open by default. Form and block settings on the right, closed by default.
  - Each panel has its own floating button to open it (palette: building-blocks icon; settings: sliders icon). On desktop the buttons sit just outside the canvas's top corners; on mobile they move inside the canvas.
  - Close either panel with the X button in its top corner or the `Escape` key.
  - On wide screens both panels can be open beside the canvas. When there is room for only one, opening one closes the other.
  - On mobile, panels become sliding drawers over the canvas (palette from the left, settings from the right). Both start closed on mobile so the form is visible first. Drawers close with the X button, `Escape`, or a tap outside.
  - Clicking a widget in the palette adds it below the selected block (or at the end of the form). This is the only way to add widgets on mobile; on desktop, widgets can still be dragged onto the canvas.
  - The canvas fills the remaining height of the screen and scrolls independently of the panels.
- **Block Selection Opens Its Settings** (Effort: S): Clicking a block opens the settings panel (or drawer) and shows that block's settings.
  - Clicking empty canvas, pressing `Escape`, or deleting the selected block switches the panel back to form settings (title, description, theme, submit/reset buttons).
  - The settings panel shows which block is being edited and has a clear "Form settings" link back.
  - `Escape` closes an open panel or drawer first; pressing it again deselects the block.
- **Block Controls Outside the Block** (Effort: M): Move block controls off the block's content so they never cover it.
  - The drag handle sits just outside the block's left edge, and duplicate and delete sit just outside its right edge. The canvas gets side margins to fit them.
  - Controls appear when a block is hovered, selected, or focused with the keyboard.
  - Blocks are dragged only by the handle; clicking anywhere else on a block selects it. This fixes Firefox, which currently cannot tell a click from the start of a drag.
  - A small movement threshold before a drag starts, so clicking the handle doesn't trigger a drag by accident. Keyboard users can focus the handle and reorder with the arrow keys.
  - On touch screens and narrow layouts (no hover and no side space), controls appear only on the selected block, inside its top edge.
- **Remember Panel Preferences** (Effort: S): The builder remembers which panels were open and restores them on the next visit, saved automatically on every change.
  - Saved separately for desktop and mobile layouts on each device, since the two layouts work differently.
  - Panels appear in their saved state on load without visibly jumping into place.
- **Inline Insertion and Command Menu** (Effort: M): Add a block exactly where it belongs without going through the palette. This also reduces reliance on drag-and-drop, especially on mobile.
  - A "+" button appears before the first block, between blocks, and after the last block (as in Medium). Clicking it adds a block at that position.
  - The "+" opens a searchable menu of block types (as in Notion), usable with mouse or keyboard. Field types are listed first. A shortcut (`/` or `Ctrl/Cmd+K`) opens the same menu.
  - On touch screens, the "+" is always shown below the selected block.
- **Read-only Archived Forms** (Effort: S): Archived forms show no drag handles, block controls, "+" buttons or palette insertion, and their settings are shown read-only.

### User Experience & Features

- **Loading States Between Pages** (Effort: S): Show immediate feedback when moving to another page.
  - Today, switching between a form's Builder, Analytics and Submissions tabs keeps the old page frozen on screen until the new one is ready, with no sign that anything is happening.
  - Add skeleton placeholders for every page that loads data: analytics, submissions list and detail, admin pages, and the public form.
  - Show a loading indicator on the tab or link that was clicked until its page appears.
- **Progress Feedback on Actions** (Effort: S): Every action that waits on the server shows that it is in progress.
  - Publish, move to draft, archive, delete form, clear report and create form show an "in progress" message (e.g. "Publishing…"), which then changes to success or an error. Today only the builder's auto-save does this.
  - The status badge updates as soon as the button is pressed, and changes back if the request fails.
- **Form Title and Description on the Form** (Effort: S): Show the form's title and description at the top of the form automatically.
  - Today the title is never shown on the form itself, so users add a Heading block just to give their form a title. The description is stored but can't be edited and is never shown.
  - Render title and description in the builder canvas, preview and public form.
  - Make the description editable in form settings.
- **Submission Count** (Effort: XS): Show how many submissions a form has next to the "Submissions" heading, in muted text (e.g. "Submissions 24").
  - Use the total from the database, not the number of rows currently loaded, so the count stays correct once the list is paginated.
- **Builder Onboarding** (Effort: L): A short, skippable walkthrough of the builder for first-time users.
  - A welcome screen with "Start tour" and "Skip".
  - Then about five hints pointing at the real interface, in order: the canvas, the widget palette, block controls, the settings panel, and preview & publish. Each shows its position ("2 of 5") with Back, Next and Skip; `Escape` also skips.
  - The tour opens whatever panel or selection it needs to point at, and restores the user's own layout when it ends.
  - Finishing or skipping is saved to the user's account automatically, so the tour doesn't reappear on other browsers or devices. Closing the page mid-tour shows it again next time.
  - A help button (question-mark icon) in the bottom-right corner of the builder replays the tour at any time.
  - The saved state records which version of the tour was seen, so a future redesign can show an updated tour once.
  - The tour does not start automatically on archived forms.
- **Builder Help** (Effort: M): Explain block settings without leaving the page.
  - Tooltips explaining what each block setting does.
  - The help button grows into a small menu (replay tour, keyboard shortcuts, documentation).
- **Save and Discard Workflow** (Effort: M): Make it clear what has been saved and allow changes to be undone.
  - "Discard changes" to revert the form to its last saved version.
  - A "Last saved" timestamp in the builder.
- **Undo from Notifications** (Effort: M): Let users reverse a destructive action straight from its confirmation toast (e.g. "Block deleted — Undo").

### Authentication & Authorization

- **Social Sign-in** (Effort: M): Let users sign in with existing accounts instead of creating a new password.
  - Google and GitHub sign-in.
  - Link a social account to an existing email/password account with the same address.
- **User Impersonation** (Effort: L): Let admins see the app exactly as a specific user does, to help with support requests.
  - Admins can temporarily act as any user.
  - Every impersonation session is recorded in an audit log (who, whom, when).

## Medium Priority

### Design & Visual Consistency

- **Better Form Themes** (Effort: M): Make the built-in form themes look more polished and render the same on every device.
  - Fonts: themes currently rely on fonts installed on the respondent's device, which differ between operating systems or are missing (falling back to another font). Self-host a small set of fonts (two or three families) and give each theme one body font and one heading font.
  - Colors: every theme already passes accessibility contrast, but secondary text is almost as dark as main text, so there is little visual hierarchy, and brand colors are very dark, which looks heavy. Make secondary text visibly lighter (while still accessible), use more vivid brand colors, and use less-tinted backgrounds.
  - Add an automated contrast check for every theme so future changes can't drop below accessibility requirements.

### User Experience & Features

- **Show Less by Default** (Effort: M): Review what each screen displays, rank it by importance, and show secondary information only when it is needed (on hover, expand, or in a menu).
  - Dashboard form cards: keep the title, status and one key metric visible. "Created by" and creation date become secondary.
  - Form page header: keep the main action and Preview visible. Move less frequent actions (archive, clear report, delete) into the "more" menu. Consider showing the submission count on the Submissions tab.
  - Block settings panel: always show the basics (label, field key, required). Put validation and advanced settings in collapsible sections.
- **User Settings Page** (Effort: M): A page where users can see and change their saved preferences in one place, instead of each preference only being set where it is used.
  - Default panel visibility in the builder.
  - Replay or reset the builder onboarding.
  - App theme (light/dark) and default device preview.
  - Optionally sync builder preferences across devices by storing them on the user's account instead of in the browser.

### Form Builder

- **More Field Types and Clearer Categories** (Effort: L): Offer the field types people expect from other form tools, grouped so the right one is easy to find.
  - New fields, most common first: date, phone, yes/no, star rating, NPS (0–10), then time and linear scale.
  - Categories: Text (short text, long text, email, URL, phone, number); Choice (radio, checkbox, dropdown, yes/no); Rating & scale (star rating, NPS, linear scale); Date & time; Layout (heading, paragraph, separator), listed last since most forms are built from fields.
  - Each new field type comes with matching analytics (e.g. NPS shows the net promoter score, not just answer counts).
- **Form Spacing** (Effort: S): Let each form choose how much space sits between its fields.
  - Three options: Compact, Comfortable (default) and Spacious.
  - Set in form settings and applied the same way in the builder, preview and public form.
- **Change Block Type** (Effort: M): Convert an existing block to a related type without deleting and recreating it.
  - Conversions are allowed only between related types: heading ↔ paragraph; text-style fields (short text, long text, number, email, URL, password); choice fields (radio, dropdown, checkbox group).
  - Settings both types share (label, field key, placeholder, required, options) carry over. Settings specific to the old type are reset.
  - On a published form with submissions, ask for confirmation first, because changing a field's type can make earlier answers inconsistent in analytics.
- **Custom Themes** (Effort: XL): Let users create, save and reuse their own form themes, in addition to the six built-in presets.
  - Users can save multiple themes and apply one theme to many forms (managed from a theme library page).
  - A token editor in the builder's settings panel shows changes on the canvas instantly, without saving first.
  - "Save as custom theme" and "Reset to preset" actions. Users can only apply themes they own.
  - Theme values are validated against an allow-list before they reach a public form, and a contrast check prevents publishing an unreadable theme.
  - Implementation notes:
    - Store custom themes in a separate `CustomFormTheme` table (`tokens` as JSON, owned by a user), referenced from `Form.customThemeId`.
    - Do **not** add `"custom"` to the `PredefinedFormTheme` enum. `Form.theme` stays as the base preset, and the custom theme is a partial overlay on top of it.
    - Apply overrides as inline `--form-*` CSS variables on `FormThemeContainer`, which take precedence over the preset's `[data-form-theme]` styles.

### Code Quality & Testing

- **Component Tests for Existing Components** (Effort: M): Test the existing design-system components (`App*` and `Form*`) on their own with React Testing Library, focusing on behaviour (keyboard use, focus, disabled and error states) rather than appearance.
  - New interactive components (the side-panel drawer, insert menu and onboarding tour) get their component tests when they are built, as part of those tasks.
- **Gated Production Deploys** (Effort: S): Stop a broken build from ever reaching users.
  - Turn off automatic publishing in Netlify. Each production build waits at its own private URL, the smoke test runs against it, and it is published only if the test passes.

### Analytics & Metrics

- **Richer Form Analytics** (Effort: XL): Extend the existing analytics pages with more ways to slice and share data. Each bullet can ship on its own.
  - Filter by time range (last 7, 30 or 90 days).
  - Export analytics as CSV or PDF.
  - Compare results across multiple forms.
  - Track how long respondents take to complete a form.
  - Show where respondents are located.
  - Live updates while viewing analytics (via WebSockets or polling).

### Backend Integration & Data

- **Remember More Preferences** (Effort: S): Extend the saved builder preferences beyond panel visibility.
  - Selected device preview (desktop, tablet, mobile).
  - Form layout preferences.

## Low Priority

### Advanced Features

- **Inline Block Editing** (Effort: L): Edit a block's main content directly on the canvas, for the quickest changes.
  - Type a heading, field label or option text directly in the block.
  - Other settings for the selected block appear in a compact toolbar above it (e.g. alignment, size, options list), with the full settings panel still available for everything else.
  - Basic formatting (bold, italic, links) in the form description, field help text and paragraphs. Stored in a structured format and rendered only from an allowed set of formatting, never as raw HTML, so it can't be used to inject scripts.
  - Validation errors stay in the settings panel or a small indicator, so the canvas keeps looking like the real form.
- **Scheduling and Duplication** (Effort: M): More control over a form's lifecycle.
  - Schedule a form to publish at a specific date and time.
  - Automatically archive a form after an expiry date.
  - Duplicate a form (created as "Copy of …").
- **Version History** (Effort: XL): Keep a record of changes to each form.
  - Browse past versions with a log of what changed.
  - Restore a previous version.
  - Compare two versions side by side.
  - Handle conflicts when two people edit the same form at once.
- **Layout Blocks** (Effort: XL): Arrange fields in groups and columns instead of a single vertical list.
  - Group block (a container that holds other blocks).
  - Column block (place blocks side by side).
  - Insert and reorder blocks inside containers.
  - Update the form data model to support nested blocks.
  - Consider merging heading, paragraph and separator into a single "Section" block at the same time.
- **Conditional Logic** (Effort: XL): Make forms respond to earlier answers.
  - Show or hide fields based on other answers.
  - Apply validation rules only under certain conditions.
  - Branch respondents to different sections.
  - Skip questions in surveys based on previous responses.
- **Form Templates** (Effort: L): Start from a ready-made form instead of a blank one.
  - Built-in templates such as contact forms, surveys and registration forms.
  - Save your own forms as templates and share them.
  - A gallery for browsing templates.
- **Advanced Validation** (Effort: M): Validation rules beyond the per-field basics.
  - Rules that compare fields (e.g. "end date after start date").
  - Custom validation functions.
  - Server-side checks (e.g. "username already taken").
- **File Upload Field** (Effort: L): Let respondents attach files.
  - Single or multiple files.
  - Limits on file type and size.
  - Image previews and drag-and-drop upload.
  - Needs file storage outside the database.
- **Multi-language Support** (Effort: XL): Use the app and publish forms in multiple languages.
  - Translated app interface.
  - Translations for form labels and content.
  - Right-to-left language support.
  - Locale-aware dates and numbers.

### Code Quality & Testing

- **Performance at Scale** (Effort: M): Keep the app fast as the number of forms and submissions grows.
  - Load routes and heavy components only when needed.
  - Client-side data caching (e.g. React Query) to avoid repeat requests.
  - Virtualised scrolling for long form and submission lists.
- **Design System Quality** (Effort: M): Make the shared components accessible and well documented.
  - Text and controls meet WCAG AA color contrast in every app and form theme.
  - Full keyboard support in dropdowns and modals (focus stays inside, `Escape` closes, type-to-search in dropdowns, focus returns to where it was), so the builder and public forms work without a mouse.
  - Keep the `/demo` component gallery until a dedicated tool such as Storybook replaces it.

## Considered and Not Planned

Ideas that were evaluated and set aside, with the reason, so they aren't re-proposed without new information.

- **Removing the heading, paragraph and separator blocks**: Existing forms use them, and section headings are a real need in longer forms. The underlying problem (no form title on the form) is solved by **Form Title and Description on the Form**, and these blocks move to the last category instead.
- **Rich text in field labels and choice options**: Labels also serve as column headers in submissions, analytics and exports, so formatting there would need plain-text fallbacks everywhere and makes screen-reader output worse. Basic formatting is planned only for descriptions, help text and paragraphs (see **Inline Block Editing**).
- **A scheduled "keep-warm" request as the main speed fix**: It keeps only one server instance warm and hides the real causes. It may be used as a temporary measure while the fixes in **Faster Page Loads in Production** are made.
- **Running end-to-end tests inside the Netlify build**: It uses build minutes, needs browser dependencies on the build server, and tests a local server instead of the deployed site. GitHub Actions against deploy previews covers the same need.
- **Snapshot tests and coverage-percentage targets**: Snapshots break on every harmless markup or style change, and a coverage percentage doesn't show which user flows and rules are actually protected. Coverage is tracked as the list of tested flows and rules instead.
- **Running the full end-to-end suite against production on a schedule**: It would create real data and distort analytics. Production gets a short, self-cleaning smoke test; the full suite runs on deploy previews.
