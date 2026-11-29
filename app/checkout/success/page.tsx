"use client";

import Link from "next/link";
import {useEffect,useState} from "react";
import {money} from "@/components/cart-provider";
import {StoreHeader} from "@/components/store-header";
import {DEMO_MODE} from "@/lib/demo";

type LastOrder={orderNumber:string;total:number;items:{title:string;quantity:number;total:number}[]};

export default function CheckoutSuccessPage(){
  const [order,setOrder]=useState<LastOrder|null>(null);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    try{
      const raw=window.sessionStorage.getItem("superstoresa-last-order");
      if(raw) setOrder(JSON.parse(raw));
    }catch{/* show the generic message */}
    setLoaded(true);
  },[]);

  return <main>
    <StoreHeader/>
    <section className="shell pageSection">
      <div className="panel confirmation">
        <p className="sectionKicker">{DEMO_MODE?"DEMO COMPLETE":"ORDER RECEIVED"}</p>
        <h1 className="pageTitle">{DEMO_MODE?"That's the checkout flow.":"Thank you for your order."}</h1>
        {!loaded?null:order
          ?<>
            <p>{DEMO_MODE?"Sample order number":"Your order number is"} <strong>{order.orderNumber}</strong>{DEMO_MODE?".":". Keep it for any questions about your order."}</p>
            <ul className="miniLines">{order.items.map((i,n)=><li key={n}><span>{i.title} × {i.quantity}</span><span>{money(i.total)}</span></li>)}</ul>
            <div className="summaryRow total"><span>Total</span><strong>{money(order.total)}</strong></div>
          </>
          :<p>{DEMO_MODE?"Add a product and check out to see a sample confirmation.":"Your order was received. If you didn't see an order number, check the details you entered or contact us."}</p>}
        <p className="muted small">{DEMO_MODE?"This is a demo. No order was placed and no payment was taken.":"Your order is saved as pending. Online payment isn't switched on yet, so no payment has been taken."}</p>
        <Link href="/" className="primaryButton">Back to the shop</Link>
      </div>
    </section>
  </main>;
}
