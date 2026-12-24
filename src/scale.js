// Paper coordinates stay in survey units (20 m). Only the assembled model
// grows in render space. Ink, unlike buildings, has its own physical size.
export const mapScale=3
export const soleLength=.345
export const soleWidth=.215
export const stepRate=3.12

// SVG routes are symbols. Keep their split sole readable in an overview,
// and limit it to roughly a shoe length on a close-up room floor.
export function inkScale(pixelsPerUnit,phone){
 const size=.53+Math.sqrt(pixelsPerUnit*soleLength/mapScale)/20
 return Math.min(phone?.69:.81,phone?size*.92:size)
}
