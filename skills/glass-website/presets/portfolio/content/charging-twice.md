A customer presses Pay. The request reaches your server, the card is charged, and then the connection drops before the reply gets back. The app does the sensible thing and tries again.

Now there are two payments.

## The retry is not the bug

Networks fail, so clients retry. The bug is a server that treats the second request as a new instruction instead of a repeat of the first.

## Give each attempt a name

The client makes one key when the customer reaches the pay step and sends it with every try.

```js
await fetch('/api/pay', {
  method: 'POST',
  headers: { 'Idempotency-Key': order.payKey },
  body: JSON.stringify({ orderId: order.id })
});
```

The server stores the key with the result. If it sees the key again, it returns the stored result and charges nobody.

## Three details people miss

- Save the key **before** calling the payment provider, not after.
- Two requests can arrive together, so the key needs a unique index.
- Keep keys for longer than your longest retry window.

> A payment endpoint without a key is a bet that the network never blinks.
