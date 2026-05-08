const OrderRepository = require('../infrastructure/repositories/orderRepository')

class ProcessOrder {
  constructor() {
    this.orderRepository = new OrderRepository()
  }

  async execute(orderData) {
    console.log('Processando pedido:', orderData)

    if (!orderData.amount) {
      throw new Error('Dados inválidos')
    }

    const savedOrder = await this.orderRepository.save(orderData)

    return savedOrder
  }
}

module.exports = ProcessOrder