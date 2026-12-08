-- Đơn đặt khi đã đăng nhập thì gắn với tài khoản; đặt không cần đăng nhập thì để trống
ALTER TABLE orders ADD COLUMN customer_id BIGINT;
ALTER TABLE orders ADD CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers (id);
CREATE INDEX idx_orders_customer ON orders (customer_id);
