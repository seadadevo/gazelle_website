import { Metadata } from 'next'
import { CartContent } from './cart-content'

export const metadata: Metadata = {
  title: 'Shopping Cart | Gazelle',
  description: 'Review your shopping cart and proceed to checkout',
}

export default function CartPage() {
  return <CartContent />
}
