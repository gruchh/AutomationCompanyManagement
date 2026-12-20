ALTER TABLE employees
    ADD COLUMN keycloak_user_id VARCHAR(255);

CREATE UNIQUE INDEX uq_employees_keycloak_user_id
    ON employees (keycloak_user_id);
