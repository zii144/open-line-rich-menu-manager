# Rich Menu Switch Troubleshooting Guide

## Overview

The `richmenuswitch` action allows users to switch between different rich menus (like tabs). This feature requires proper setup of aliases and correct timing.

## Common Issues and Solutions

### ✅ Issue 1: Alias Not Created

**Symptom:** Rich menu switch action doesn't work on device, no error but nothing happens when clicking the area.

**Cause:** The target rich menu doesn't have an alias created yet.

**Solution:**

1. Go to the target rich menu (the one you want to switch TO)
2. Set an "選單別名 ID" (Menu Alias ID) in the editor
3. Publish the menu
4. Go back to the source menu and set up the `richmenuswitch` action
5. The action will now reference the alias and work correctly

**How it works in the editor:**

- When you create/update a rich menu, you can set an alias ID in the left sidebar
- The alias is automatically created when you publish
- Other menus can reference this alias in their `richmenuswitch` actions

---

### ✅ Issue 2: Stale Alias After Menu Update

**Symptom:** Rich menu switch worked before but stops working after updating the rich menu.

**Cause:** When updating a rich menu, LINE deletes the old menu and creates a new one with a new ID. The alias was pointing to the old (deleted) menu ID.

**Solution:**

- **FIXED:** The system now automatically updates the alias to point to the new menu ID when you update a menu
- If you manually changed the alias ID during update, the old alias is deleted and a new one created

**How to verify:**

1. Check the "別名" field in the library MenuCard - it should show your alias
2. Verify the alias exists by going to editor and checking the dropdown of available aliases

---

### ✅ Issue 3: Wrong Alias ID in richmenuswitch Action

**Symptom:** You get an error or the switch doesn't work.

**Cause:** The `richMenuAliasId` in the `richmenuswitch` action doesn't match any existing alias.

**Solution:**

1. Open the menu editor where the `richmenuswitch` action is defined
2. Select the area with the `richmenuswitch` action (right sidebar)
3. Use the dropdown to select from available aliases
4. Make sure you select the correct alias ID
5. The dropdown shows: `alias-id → target-menu-id`

**Important:** The alias must exist BEFORE you can use it in a `richmenuswitch` action!

---

### ✅ Issue 4: Menu Not Displayed

**Symptom:** Rich menu doesn't appear on the device.

**Cause:** The menu is not set as default or linked to users.

**Solution per LINE documentation** (https://developers.line.biz/en/docs/messaging-api/switch-rich-menus/#richmenu-switch-06):

1. **Set the source menu as default:**

   - Go to library
   - Click the star icon (⭐) on the menu you want to display
   - This sets it as the default menu for all users

2. **The target menu will be displayed automatically when switching** - no need to set it as default

**Display Priority:**
According to LINE's documentation, rich menus have this priority:

1. Per-user rich menu (highest priority)
2. Default rich menu (shown to all users)

When using `richmenuswitch`, the switched menu becomes a per-user menu and has higher priority than the default.

---

### ✅ Issue 5: Circular Dependencies

**Symptom:** Infinite switching or menu not switching back.

**Cause:** Menu A switches to Menu B, but Menu B doesn't have a way back to Menu A.

**How to Create a Working Tab System:**

**Example: Tab A and Tab B**

**Tab A (Main Menu):**

1. Create Tab A menu with areas
2. Set alias ID: `tab-a`
3. One area has `richmenuswitch` action:
   - Alias ID: `tab-b` (switches to Tab B)
4. Publish

**Tab B:**

1. Create Tab B menu with areas
2. Set alias ID: `tab-b`
3. One area has `richmenuswitch` action:
   - Alias ID: `tab-a` (switches back to Tab A)
4. Publish

**Set default menu:**

- Go to library
- Set Tab A as default (click star icon)
- Users will see Tab A, and can switch to Tab B, then back to Tab A

---

## Proper Setup Flow

### Creating a Rich Menu with Switch Action

1. **Create Menu A (will be default):**

   - Name: "Tab A"
   - Set alias: "tab-a"
   - Create areas with `richmenuswitch` action pointing to "tab-b"
   - Upload image and publish

2. **Create Menu B:**

   - Name: "Tab B"
   - Set alias: "tab-b"
   - Create areas with `richmenuswitch` action pointing to "tab-a"
   - Upload image and publish

3. **Set Menu A as default:**

   - Go to library
   - Click star icon on "Tab A"
   - This makes it the default menu

4. **Test on device:**
   - Open LINE app
   - Navigate to your LINE Official Account
   - You should see "Tab A"
   - Tap the area that switches to Tab B
   - Should now show "Tab B"
   - Tap to switch back to Tab A

---

## Technical Details

### How Aliases Work

According to [LINE's documentation](https://developers.line.biz/en/docs/messaging-api/switch-rich-menus/#richmenu-switch-06):

1. **Rich menu alias** is a persistent reference to a rich menu by ID
2. Even when the rich menu ID changes (after update), the alias remains the same
3. Aliases allow `richmenuswitch` actions to work across menu updates

### API Flow

When you update a rich menu:

1. Old menu is deleted
2. New menu is created with new ID
3. **Our fix:** Alias is automatically updated to point to the new menu ID
4. `richmenuswitch` actions continue to work because they reference the alias, not the menu ID directly

---

## Verification Checklist

Before testing on a device, verify:

- [ ] Source menu has an alias ID set
- [ ] Target menu has an alias ID set
- [ ] The `richmenuswitch` action uses the correct alias ID from the dropdown
- [ ] Both menus have images uploaded and published
- [ ] At least one menu is set as default in the library
- [ ] The `data` field is filled in the `richmenuswitch` action

---

## Debugging Steps

1. **Check alias exists:**

   - Go to editor for target menu
   - Check if "選單別名 ID" field has a value
   - Check if the alias appears in the dropdown of available aliases in other menus

2. **Check richmenuswitch action:**

   - Open the menu editor with the switch action
   - Select the area in right sidebar
   - Verify the alias ID is correct
   - Verify the data field is filled

3. **Check menu display:**

   - Go to library
   - Verify menus are published (not just saved)
   - Check if source menu is set as default (star icon)

4. **Test on LINE app:**
   - Make sure you're testing as a user (not admin)
   - Check if the menu is visible
   - Tap the switch area and verify it switches menus

---

## Common Error Messages

### "Rich menu alias not found"

- **Cause:** The alias doesn't exist in LINE
- **Solution:** Create the alias for the target menu first

### "Rich menu not found"

- **Cause:** The menu ID doesn't exist or was deleted
- **Solution:** Re-publish the menu, the alias should automatically update

### Nothing happens when tapping

- **Cause:** Missing alias or wrong alias ID
- **Solution:** Verify the alias exists and is correctly referenced

---

## Summary of Fixes Applied

### ✅ Fixed in this update:

1. **Alias preservation on menu update**

   - PUT endpoint now saves existing alias before deleting menu
   - Recreates alias for new menu ID automatically
   - Prevents alias from becoming orphaned

2. **Alias ID change handling**

   - Editor detects when user changes alias ID during update
   - Properly deletes old alias and creates new one
   - Prevents duplicate aliases

3. **Proper alias lookup**

   - Uses old menu ID when checking for existing alias during updates
   - Prevents false positives during alias management

4. **Label field added**
   - Added missing optional `label` field for `richmenuswitch` action
   - Matches LINE API specification exactly

---

## Reference

- LINE Documentation: https://developers.line.biz/en/docs/messaging-api/switch-rich-menus/
- Rich Menu API Reference: https://developers.line.biz/en/reference/messaging-api/#rich-menu
- Alias API Reference: https://developers.line.biz/en/reference/messaging-api/#richmenu-alias
