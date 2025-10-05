import NavBar from '../NavBar'

export default function NavBarExample() {
  return <NavBar onSearch={(query) => console.log('Search:', query)} />
}
