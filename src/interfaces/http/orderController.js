const CreateOrder = require('../../application/createOrder')
const OrderRepository = require('../../infrastructure/repositories/orderRepository')
const GetOrderById = require('../../application/GetOrderById')
const OrderPublisher = require('../../infrastructure/queue/orderPublisher')



class OrderController {

    static async create(req, res) {
        try {
            const repository = new OrderRepository()
            const publisher = new OrderPublisher()

            const useCase = new CreateOrder(repository, publisher)

            const order = await useCase.execute(req.body) 

            return res.json(order)

        } catch (err) {
            return res.status(400).json({ error: err.message })
        }
    }   

    static async getById(req, res) {
    try {
      const repository = new OrderRepository()
      const useCase = new GetOrderById(repository)
      const order = await useCase.execute(req.params.id)

        if (!order) {
          return res.status(404).json({ error: 'Pedido não encontrado' })
        }

      return res.json(order)

    } catch (err) {
      return res.status(500).json({ error: err.message })
    }
    
  }
}

module.exports = OrderController