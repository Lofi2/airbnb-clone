import L from 'leaflet'

// Leaflet's default PNG marker icons break under Vite's bundler (wrong asset
// paths). We sidestep that with an inline-SVG divIcon, which also lets the pin
// use the single Rausch accent (#ff385c) from design.md instead of stock blue.
const PIN = `
<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg">
  <path d="M15 0C6.7 0 0 6.7 0 15c0 10.5 13.4 25.4 14 26 .5.6 1.5.6 2 0 .6-.6 14-15.5 14-26C30 6.7 23.3 0 15 0z" fill="#ff385c"/>
  <circle cx="15" cy="15" r="6" fill="#fff"/>
</svg>`

export const listingPin = L.divIcon({
  html: PIN,
  className: 'listing-map-pin', // no default Leaflet styling
  iconSize: [30, 42],
  iconAnchor: [15, 42], // tip of the pin sits on the coordinate
})
