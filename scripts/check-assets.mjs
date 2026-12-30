import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (path) => readFileSync(fileURLToPath(new URL('../' + path, import.meta.url)))
const model = read('src/assets/3d model/screen-Dashboard.glb')
assert.equal(model.toString('ascii', 0, 4), 'glTF')
const gltf = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)))
const hinge = gltf.nodes.find((node) => node.name === 'Hinge_Pivot')
function containsScreen(node) {
  return (
    node.name === 'Screen-Dashboard' ||
    (node.children || []).some((index) => containsScreen(gltf.nodes[index]))
  )
}
assert.ok(hinge && containsScreen(hinge), 'The MacBook display must be a descendant of Hinge_Pivot')
const laptop = read('src/components/Laptop.tsx').toString()
const projects = read('src/components/Projects.tsx').toString()
assert.match(laptop, /const CLOSED_LID = 200 \* DEG/)
assert.match(laptop, /zoom\.get\(\) \* opened/)
assert.match(projects, /pin: stage\.current/)
assert.doesNotMatch(projects, /data-arrived|scale: reduced|Gulir untuk masuk ke layar/)
const media = read('src/data/media.ts').toString()
const photos = [...media.matchAll(/src:\s*['"](\/media\/[^'"]+)['"]/g)].map((match) => match[1])
assert.equal(photos.length, 28, 'Expected every artwork from the Figma Archive')
assert.equal(new Set(photos).size, photos.length, 'Each work needs its own gallery image')
assert.equal((media.match(/featured: true/g) || []).length, 8, 'Expected eight featured works')
assert.equal((media.match(/caption:/g) || []).length, photos.length)
const posters = [0, 1, 2].map((index) => '/art/study-' + index + '.webp')
const previews = photos.map((photo) => photo.replace('/media/archive/', '/media/archive/previews/'))
const images = [...photos, ...previews, ...posters, '/art/laptop.webp', '/art/jellyfish.webp']
for (const image of images)
  assert.equal(read('public' + image).toString('ascii', 8, 12), 'WEBP', image)
console.log('Verified laptop hinge, scroll pin integration, gallery captions and local fallbacks.')

