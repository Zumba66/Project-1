import React,{createContext,useState,useContext} from "react";
const CartContext=createContext()

export function CartProvider({children}) {
	const[cartItems,setCartItems]=useState([])

	const addToCart=(product)=>{
		setCartItems((prevItems)=>{
         const isExisting=prevItems.find((item)=>item.id===product.id)

		if(isExisting){
			return prevItems.map((item)=>item.id===product.id? {...item,quantity :item.quantity+1}:item);
		}
		return[...prevItems,{...product,quantity:1}]
	})
		
}
return(
	<CartContext.Provider value={{cartItems,addToCart}}>
		{children}
	</CartContext.Provider>
)
}
export function useCart(){
    return useContext(CartContext)
}