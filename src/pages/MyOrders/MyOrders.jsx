import React, { useContext, useEffect, useState } from 'react'
import './MyOrders.css'
import { StoreContext } from './../../components/context/StoreContext';
import axios from 'axios';
import { assets } from './../../assets/assets';
import { io } from 'socket.io-client';

const MyOrders = () => {

const {url, token} = useContext(StoreContext);
const [data, setData] = useState([]);

const fetchOrders = async () =>{
    if (!token) return;
    const response = await axios.post(url+'/api/order/userorders', {}, {headers:{token}})
    setData(response.data.data || []);
}

useEffect(()=>{
    if (!token) return;

    fetchOrders();
    const socket = io(url, {
        transports: ["websocket"],
        reconnectionAttempts: 5,
        auth: { token }
    });

    const handleOrderEvent = (payload) => {
        if (payload.orders) {
            setData(payload.orders);
            return;
        }

        if (payload.order) {
            setData((orders) => {
                const remaining = orders.filter((order) => order._id !== payload.order._id);
                return payload.type === "order.deleted" ? remaining : [payload.order, ...remaining];
            });
        }
    };

    socket.on("orders:snapshot", handleOrderEvent);
    socket.on("orders:activity", handleOrderEvent);
    socket.on("orders:auth_error", fetchOrders);
    socket.on("connect_error", fetchOrders);

    return () => socket.disconnect();
},[token])

  return (
    <div className='my-orders'>
        <h2>My Orders</h2>
        <div className="container">
            {!data.length && <p className='my-orders-empty'>No orders placed yet.</p>}
            {data.map((order, index)=>{
                    return (
                        <div key={order._id || index} className="my-orders-order">
                            <img src={assets.parcel_icon} alt="" />
                            <p>{order.items.map((item, index)=>{
                                if(index === order.items.length-1){
                                    return item.name+" x "+item.quantity
                                }else{
                                    return item.name+" x "+item.quantity + ","
                                }
                            })}</p>
                            <p>${order.amount}.00</p>
                            <p>Items: {order.items.length}</p>
                            <p><span>&#x25cf;</span><b>{order.status}</b></p>
                            <button onClick={fetchOrders}>Refresh Status</button>
                        </div>
                    )
            })}
        </div>
    </div>
  )
}

export default MyOrders
