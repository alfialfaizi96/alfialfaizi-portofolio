Saya sedang membuat personal portfolio website dengan React + Vite + TailwindCSS + Framer Motion + GSAP + Three.js (React Three Fiber).

Saya sudah memiliki desain awal (lihat gambar yang saya lampirkan), namun saya ingin mengubahnya menjadi website premium dengan kualitas setara likova.space.

Objective

Jangan mengubah identitas desain.

Pertahankan:

Dark Blue Theme
Navy gradient
Typography elegan
Layout kiri-kanan
Foto saya sebagai hero
Timeline Education
Skills
Projects
Contact

Tetapi tingkatkan seluruh pengalaman pengguna agar terasa seperti website modern tahun 2026.

Website harus terasa cinematic, premium, futuristik, dan sangat smooth.

REFERENSI

Website utama yang menjadi referensi adalah

https://likova.space

Pelajari feel animasi website tersebut.

Saya tidak ingin copy, tetapi ingin kualitas animasi, transisi, dan interaksinya semirip mungkin.

Design Language

Gunakan konsep berikut:

Premium
Luxury
Cinematic
Dark UI
Glassmorphism ringan
Floating objects
Blue glow
Soft shadow
Modern minimalist
Apple-level smooth animation
Color Palette

Background

#08172C

Gradient

#0D2140

Accent Blue

#2E7CF6

Glow

#3FA7FF

Text Primary

#FFFFFF

Text Secondary

#C7D4EA

Animation Requirement

Semua animasi harus buttery smooth.

Gunakan:

Framer Motion

GSAP ScrollTrigger

React Three Fiber

Lenis Smooth Scroll

Motion One jika diperlukan

Jangan gunakan animasi CSS biasa apabila dapat dibuat lebih halus menggunakan library di atas.

Smooth Scrolling

Implementasikan smooth scrolling seperti Likova.

Scrolling harus memiliki:

inertia
easing
momentum
smooth reverse scrolling
no lag

Saat user scroll kembali ke atas,

SEMUA animasi harus reverse secara natural.

Tidak boleh hanya muncul sekali.

Scroll Trigger

Setiap section muncul dengan animasi berbeda.

Contoh:

About

fade

translate

blur

image scale

Education

timeline tumbuh

garis digambar

node muncul

Skills

card muncul satu per satu

sedikit rotate

hover floating

Projects

image reveal

mask animation

text slide

Contact

fade upward

background glow

Parallax

Tambahkan banyak layer parallax.

Background

bergerak paling lambat.

Glow

bergerak sedikit lebih cepat.

Foto saya

bergerak sedikit mengikuti mouse.

Text

bergerak sangat halus.

Blob

bergerak independen.

Gradient

bergerak mengikuti scroll.

Semua layer harus memiliki depth berbeda.

Mouse Interaction

Tambahkan:

cursor glow

cursor follower

magnetic button

hover distortion

tilt effect

hover light

card floating

Hero Section

Foto saya menjadi pusat perhatian.

Tambahkan:

3D floating

slow breathing animation

blue rim light

soft shadow

glow belakang

mouse parallax

Saat mouse bergerak:

foto sedikit rotate

maksimal 5°

Background ikut bergerak.

About Section

Text tidak langsung muncul.

Gunakan:

opacity

blur

translateY

word stagger animation

Heading muncul lebih dulu.

Paragraph muncul per kata.

Education

Timeline dibuat premium.

Saat discroll:

garis timeline tumbuh

node menyala

tahun muncul

card naik

Tambahkan glow pada node.

Skills

Jangan hanya pill button.

Buat lebih menarik.

Contoh:

glass card

hover glow

icon

progress animation

floating

Saat hover:

card naik

shadow berubah

gradient hidup

Project Section

Ini bagian paling penting.

Setiap project menjadi showcase.

Gunakan layout premium.

Project image:

rounded

shadow

hover zoom

mask reveal

Text:

slide

fade

stagger

Tambahkan:

Visit

Github

Case Study

button.

Saat hover image:

muncul overlay.

Contact

Tambahkan:

animated line

gradient

glass panel

social icon animation

copy email interaction

hover effect

Background

Background jangan statis.

Tambahkan:

moving gradient

noise

floating particles

soft fog

blue light

depth

Namun tetap ringan.

3D Effect

Gunakan React Three Fiber.

Tambahkan:

floating particles

slow moving spheres

wireframe

subtle geometry

Tidak berlebihan.

Harus ringan.

FPS stabil.

Section Transition

Perpindahan antar section jangan tiba-tiba.

Gunakan:

mask transition

opacity

scale

blur

parallax

Setiap section terasa menyatu.

Performance

Website harus tetap cepat.

Target:

90+ Lighthouse

60 FPS

Code splitting

Lazy loading

Image optimization

GPU acceleration

will-change

requestAnimationFrame

Tidak boleh ada scroll lag.

Responsive

Desktop

Laptop

Tablet

Mobile

Semua animasi tetap berjalan.

Namun pada mobile:

matikan animasi berat.

Gunakan versi ringan.

Navbar

Navbar dibuat floating.

Glass effect.

Saat scroll:

sedikit mengecil.

blur bertambah.

active section highlight.

smooth indicator.

Hover:

gradient.

magnetic effect.

Extra Interaction

Tambahkan:

scroll progress bar

page loading animation

image reveal

button ripple

button magnetic

text scramble effect

number counter

hover underline animation

section indicator

Accessibility

Hormati prefers-reduced-motion.

Semua animasi tetap usable.

Keyboard navigation tetap baik.

Coding Standard

Gunakan:

React

TypeScript

TailwindCSS

Framer Motion

GSAP

React Three Fiber

Lenis

React Icons

Komponen harus modular.

Pisahkan:

components

hooks

utils

animations

constants

assets

Jangan membuat satu file sangat panjang.

Hasil Akhir yang Saya Inginkan

Saya ingin ketika HR membuka website ini, mereka langsung merasa seperti sedang membuka website studio desain premium, bukan sekadar portfolio mahasiswa.

Feel yang saya inginkan:

sangat elegan
sinematik
premium
modern
profesional
immersive
interaktif
banyak depth
animasi halus
parallax multi-layer
reverse animation saat scroll ke atas
transisi yang seamless
performa tinggi
tetap mempertahankan tema dark blue seperti desain awal saya

Jangan hanya memperbaiki tampilan, tetapi bangun ulang pengalaman pengguna (user experience) sehingga website terasa hidup, responsif terhadap interaksi pengguna, dan memiliki kualitas visual mendekati website premium seperti Likova.space, tanpa meniru secara langsung desain maupun aset visualnya.