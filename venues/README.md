# Page 02 · Venue maps

1. Copy each public seating map to **venues/png/**. Use a separate PNG file for each map.
2. Open **venues/venues.json**. Set **longSideM** to the real distance in metres across the longer edge of the entire PNG, including any margins. Use a number without units. A 2000 × 1500 image uses the horizontal distance. A 1500 × 2000 image uses the vertical distance.
3. For an existing venue edit its row. For a new venue add a comma after the previous object and insert a new object before the final closing bracket.

```json
{
  "name": "Example Arena",
  "city": "Tokyo",
  "png": "example-arena.png",
  "longSideM": 132.5
}
```

4. Commit both the PNG and catalogue to main. GitHub Actions validates the entries and publishes the listed maps. A deployed page reads these defaults on load. Device-specific maps and restored backups take priority. Choose **Restore map** to apply the published version to an existing device.

## Existing values

Keep the existing Japanese venue names and mapId values stable for saved arrows. If replacing a map with a different crop or layout, remove its mapId and metres fields and enter a new longSideM. The build assigns a new map ID so arrows for the old layout will not be drawn in the wrong places.

- **longSideM** is the only scale input needed. The historic **metres** field is an internal two-point calibration factor. The build ignores it when the long-side distance changes.
- **shift** is the vertical offset in metres. **alpha** is opacity from 0 to 1. **style** is 0 for poster, 1 for dark or 2 for original.
- 京セラドーム大阪 and 横浜アリーナ have no PNG in the source backup. Fill in both null fields to add a map. Their original venue data remains available.
- The default catalogue excludes private fan interactions and member profiles. Do not put a personal fanres.json backup in the repository.
