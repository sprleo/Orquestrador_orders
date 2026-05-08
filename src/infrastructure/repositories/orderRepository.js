const db = require('../database/mysql')

class OrderRepository {
  async save(order) {
    const [result] = await db.execute(
      'INSERT INTO orders (amount, status) VALUES (?, ?)',
      [order.amount, order.status]
    )

    order.id = result.insertId
    return order
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM orders WHERE id = ?', [id])
    if (rows.length === 0) {
      return null
    } else {
      const row = rows[0]
      return {
        id: row.id,
        amount: row.amount,
        status: row.status
      }
    }
  }

}

module.exports = OrderRepository