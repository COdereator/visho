import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Customize from './pages/Customize'
import Checkout from './pages/Checkout'
import Admin from './pages/Admin'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

const App = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/customize' element={<Customize />} />
        <Route path='/checkout' element={<Checkout />} />
        <Route path='/hacker' element={<Admin />} />
      </Routes>
      <Sidebar />
    </>
  )
}

export default App
