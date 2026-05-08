
class Order {
  constructor({ id, amount, status }) {
    this.id = id
    this.amount = amount
    this.status = status || 'CREATED'
  }
}

module.exports = Order