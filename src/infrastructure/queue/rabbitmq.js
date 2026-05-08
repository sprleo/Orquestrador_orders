const amqp = require('amqplib')

let channel

async function connectRabbit(retries = 5) {
  try {
    console.log('Tentando conectar no RabbitMQ...')

    const connection = await amqp.connect('amqp://rabbitmq')
    channel = await connection.createChannel()

    await channel.assertQueue('order_created', {
      durable: true
    })

    console.log('RabbitMQ conectado')

  } catch (err) {
    console.log('RabbitMQ não disponível, tentando novamente em 3s...')

    if (retries === 0) {
      throw err
    }

    await new Promise(res => setTimeout(res, 3000))
    return connectRabbit(retries - 1)
  }
}

function getChannel() {
  if (!channel) throw new Error('RabbitMQ não conectado')
  return channel
}



module.exports = { connectRabbit, getChannel}