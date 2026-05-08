const { getChannel } = require('./rabbitmq')

class OrderPublisher {
  async publish(order) {
    const channel = getChannel()

    channel.sendToQueue(
      'order_created',
      Buffer.from(JSON.stringify(order)),
      { persistent: true }
    )
  }
}

module.exports = OrderPublisher