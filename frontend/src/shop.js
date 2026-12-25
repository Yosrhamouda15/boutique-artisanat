import { createContext, useContext } from 'react'

// client actif, panier et notifications partagés entre les pages
export const Shop = createContext(null)
export const useShop = () => useContext(Shop)
