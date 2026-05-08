const Order = require('../domain/order')

class CreateOrder {
  constructor(orderRepository, orderPublisher) {
    this.orderRepository = orderRepository
    this.orderPublisher = orderPublisher
  }

  async execute(data) {
    const order = new Order(data)

    if (order.amount <= 0) {
      throw new Error('Invalid amount')
    }

    // const savedOrder = await this.orderRepository.save(order)

    await this.orderPublisher.publish(order)                   /* publica a mensagem na fila 'order_created' após o pedido ser salvo no banco de dados, garantindo que outros serviços possam reagir à criação do pedido */

    return order
  }
}

module.exports = CreateOrder