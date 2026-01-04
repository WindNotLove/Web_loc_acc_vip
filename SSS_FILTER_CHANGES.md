# SSS Skin Filter Changes

## Summary
Added a new SSS skin filtering function that automatically removes specific banned skins and filters accounts based on the number of SSS skins.

## Changes Made

### Files Modified
- `filter-logic.js`
- `assets/js/filter-logic.js`

### New Filter Function: `filterSssSkins()`

The function filters out accounts with specific SSS skins and applies the following rules:

#### Banned Skins (Removed if count = 1):
1. **TelAnnas Thần sứ F.E.E-X1** - Keywords: telannas, angel, f.e.e-x1
2. **Bijan Kình thiên Long Kỵ** - Keywords: bijan, king, dragon knight
3. **Triệu Vân Minh Chung Long Đế** - Keywords: trieu van, minh chung, long de
4. **Violet Vọng nguyệt Long Cơ** - Keywords: violet, moon gazing, long co

#### Filtering Rules:
- **If account has 1 SSS with banned skin**: Account is **REMOVED** from results
- **If account has 2+ SSS with banned skin**: Account is **KEPT** in results
- **If account has banned skin not matching pattern**: Account is **KEPT** in results
- **If account has no banned skins**: Account is **KEPT** in results

### How It Works

The filter is automatically applied during the filtering process (in the `matches()` function):

1. When a record is being checked against filters, the SSS skin filter runs first
2. It extracts the SSS skin information from the raw account data
3. It checks if any banned skin keywords are present
4. If a banned skin is found, it counts the total SSS skins
5. If count = 1, the account is filtered out; if count ≥ 2, it passes the filter

### Usage

The filter is automatically active - no configuration needed. Just run your filters normally, and the SSS skin filtering will be applied automatically.

### Example

**Account will be REMOVED:**
```
Username:pass | SSS: 1 [TelAnnas Thần sứ F.E.E-X1]
```

**Account will be KEPT:**
```
Username:pass | SSS: 2 [TelAnnas Thần sứ F.E.E-X1, Bijan Kình thiên Long Kỵ]
```

**Account will be KEPT:**
```
Username:pass | SSS: 1 [Noxia]
```
