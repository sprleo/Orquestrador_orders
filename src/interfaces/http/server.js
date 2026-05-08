require('dotenv').config()
const express = require('express')
const OrderController = require('./orderController')
const { connectRabbit } = require('../../infrastructure/queue/rabbitmq')
const OrderConsumer = require('../../infrastructure/queue/orderConsumer')

const app = express()
app.use(express.json())

app.get('/health', (req, res) => {
  res.send('OK')
})

app.post('/orders', OrderController.create)
app.get('/orders/:id', OrderController.getById)

async function start() {
  try {
    console.log('Conectando no RabbitMQ...')
    
    await connectRabbit() 

    const consumer = new OrderConsumer()
    await consumer.consume()
    
    console.log('RabbitMQ conectado')

    app.listen(3000, () => {
      console.log('Server running on port 3000')
    })

  } catch (err) {
    console.error('Erro ao iniciar aplicação:', err)
  }
}

start()