class GetOrderById {
  constructor(orderRepository) {
    this.orderRepository = orderRepository
  }

  async execute(id) {
    const order = await this.orderRepository.findById(id)

    if (!order) {
      throw new Error('Pedido não encontrado')
    }

    return order
  }
}

module.exports = GetOrderById