const { getChannel } = require('./rabbitmq')
const processOrder = require('../../application/processingOrder')

// Pegar a mensagem da fila, processar e gravar no banco de dados
class OrderConsumer {
  constructor() {
    // this.repository = new OrderRepository()
    this.processOrder = new processOrder()
  }

    async consume() {
    const channel = getChannel()
    channel.consume('order_created', async (msg) => {
        console.log('Consumindo mensagem da fila...')

      if (msg !== null) {
        console.log('Mensagem recebida da fila:', msg.content.toString())
        const orderData = JSON.parse(msg.content.toString())
        console.log('Mensagem recebida da fila:', orderData)

        try {
          await this.processOrder.execute(orderData)
          channel.ack(msg) 
        } catch (err) {
          console.error('Erro ao processar mensagem:', err)
          channel.nack(msg, false, true) 
        }
      }
    })
  }
}

module.exports = OrderConsumer