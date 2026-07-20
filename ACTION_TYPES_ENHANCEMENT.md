# Action Types Enhancement Summary

This document summarizes the enhancements made to the Rich Menu Editor for better action type support and usability.

## Changes Made

### 1. Postback Action Enhancements

#### Added Optional Fields:

- **`inputOption`** (選填) - Controls input behavior after postback action

  - Options:
    - 無 (None) - No special input behavior
    - 關閉圖文選單 (closeRichMenu) - Closes the rich menu
    - 開啟圖文選單 (openRichMenu) - Opens the rich menu
    - 開啟鍵盤 (openKeyboard) - Opens keyboard input
    - 開啟語音輸入 (openVoice) - Opens voice input
  - **UX Effect**: Determines what happens to the input UI after the user taps this area

- **`fillInText`** (選填) - Pre-fills text in the input box
  - **UX Effect**: When opening keyboard/voice input, this text appears pre-filled for user convenience

### 2. Datetime Picker Action Enhancements

#### Added Optional Fields:

- **`initial`** (選填) - Initial date/time value
  - Format: ISO 8601 datetime format
  - **UX Effect**: Sets the default date/time shown when the picker opens
- **`min`** (選填) - Minimum selectable date/time

  - **UX Effect**: Restricts selection - users can't select dates/times before this value
  - Example: Booking appointments can't be in the past

- **`max`** (選填) - Maximum selectable date/time
  - **UX Effect**: Restricts selection - users can't select dates/times after this value
  - Example: Prevent booking too far in advance

### 3. Rich Menu Switch Action Enhancements

#### Improvements Made:

1. **Dropdown Selection for `richMenuAliasId`**

   - Changed from manual text input to a dropdown menu
   - Fetches all available rich menu aliases from LINE API (`/api/richmenu-aliases`)
   - Prevents typos and errors
   - Shows loading state while fetching

2. **`data` Field Clarification**
   - Purpose: This data is sent to your webhook when the user switches menus
   - Use case: Identify which trigger caused the menu switch, useful for analytics or conditional logic

#### How Rich Menu Aliases Work:

**What is `richMenuAliasId`?**

- A human-readable identifier for a rich menu
- Acts as a stable reference that doesn't change even if the underlying menu is updated
- Allows menu navigation without hardcoding menu IDs

**How to Manage Aliases:**

1. **Create an alias:**

   - After creating a rich menu, you can create an alias for it via LINE API

   ```typescript
   POST /richmenu/alias
   {
     "richMenuAliasId": "main_menu",
     "richMenuId": "richmenu-xxx-xxx"
   }
   ```

2. **List all aliases:**

   - The editor now fetches and displays all available aliases from your LINE channel
   - No manual management needed in the editor

3. **Use in navigation:**
   - Set up rich menu switch actions using alias IDs
   - Users can navigate between menus seamlessly

## Technical Implementation

### Files Modified:

1. **`src/lib/line-api.ts`**

   - Added `listRichMenuAliases()` method to fetch all aliases

2. **`src/app/api/richmenu-aliases/route.ts`** (NEW)

   - API endpoint to fetch rich menu aliases
   - Returns all available aliases for dropdown population

3. **`src/components/editor/AreaEditor.tsx`**

   - Added optional fields for postback and datetime actions
   - Fetches and displays rich menu aliases as dropdown
   - Added helpful descriptions for each field
   - Shows required/optional indicators with red asterisk (\*)

4. **`src/lib/validators.ts`**

   - Added `cleanAction()` function to remove empty optional fields
   - Added `cleanAreas()` function to clean all areas
   - Ensures empty optional fields are not sent to LINE API

5. **`src/app/editor/page.tsx`**
   - Integrates `cleanAreas()` before sending to API
   - Ensures clean data payload to LINE API

### Key Features:

✅ **Empty field handling**: Optional fields left empty are automatically removed from the API payload  
✅ **Type safety**: All fields properly typed with TypeScript  
✅ **User guidance**: Clear labels, descriptions, and help text for each field  
✅ **Validation**: Proper validation for required vs optional fields  
✅ **Error prevention**: Dropdown for alias ID prevents manual entry errors

## Usage Examples

### Example 1: Postback with Input Options

```
Action Type: 回傳資料 (Postback)
Data: action=buy&item=123
Display Text: 購買商品
Input Option: 關閉圖文選單 (Close Menu)
Fill-in Text: (empty)
```

### Example 2: Datetime Picker with Constraints

```
Action Type: 日期時間選擇器 (Datetime Picker)
Mode: 日期 (Date)
Data: booking_date
Initial: 2024-01-01T00:00
Min: 2024-01-01T00:00
Max: 2024-12-31T00:00
```

Effect: Users can only book dates in 2024

### Example 3: Rich Menu Switch

```
Action Type: 切換圖文選單 (Rich Menu Switch)
Menu Alias ID: [Dropdown selection] main_menu
Data: nav_to_main
```

Effect: User navigates to "main_menu" when tapping this area

## Testing Recommendations

1. Test with all optional fields filled
2. Test with some optional fields empty (should work correctly)
3. Test rich menu switch with actual menu aliases in your LINE channel
4. Verify API payload doesn't contain empty optional fields
5. Test datetime picker constraints (initial, min, max)

## Next Steps

- Consider adding alias management UI in the future
- Consider adding alias creation workflow
- Add bulk alias import/export functionality if needed

