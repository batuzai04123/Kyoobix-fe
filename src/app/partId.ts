/** The address of a heading inside a lesson: "inspection" and "How to choose" give "inspection-how-to-choose". */
export const partId = (lesson: string, title: string) =>
  `${lesson}-${title
    .toLowerCase()
    .replace(/['’"“”]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`
