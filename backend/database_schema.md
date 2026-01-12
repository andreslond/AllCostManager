# Database Schema for Dynamic Costing System

## Overview
This document contains the complete PostgreSQL schema for the dynamic costing system with full historical versioning.

## Key Design Decisions
- **Versioning Strategy**: All changes create new version records instead of updating existing ones, ensuring immutability and historical traceability.
- **Cost versioning**: Recipe lines store unit cost using versioned input costs to guarantee reproducible calculations.
- **Normalization**: Input names are normalized to handle variations from different sources.
- **External syncronization** : Products and Inputs has external_id colum to syncronize with external systems.
- **Referential Integrity**: Foreign keys ensure data consistency.
- **Friendly scalability**: BIGINT primary keys, indexes on key columns, and generated columns for calculations.
- **Auditing**: Created_at and updated_at timestamps on all tables.
- **Schema Organization**: All tables are placed in a dedicated 'ar_costing' schema to isolate the application data and improve organization in multi-tenant or complex databases.

## PostgreSQL Schema

```sql
-- Create ar_costing schema
CREATE SCHEMA ar_costing;

-- UNITS table: Master list of units of measure
CREATE TABLE ar_costing.units (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    symbol VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INPUT table: Core input definitions with normalized names
CREATE TABLE ar_costing.inputs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    unit_id BIGINT NOT NULL REFERENCES ar_costing.units(id) ON DELETE RESTRICT,
    external_id BIGINT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (external_id)
);

-- INPUT_COST_VERSION table: Versioned costs for each input (per purchase)
CREATE TABLE ar_costing.input_cost_versions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    input_id BIGINT NOT NULL REFERENCES ar_costing.inputs(id) ON DELETE CASCADE,
    version_label VARCHAR(50) NOT NULL,
    quantity_purchased DECIMAL(10,4) NULL CHECK (quantity_purchased > 0),
    total_purchase_price DECIMAL(10,4) NULL CHECK (total_purchase_price >= 0),
    unit_cost DECIMAL(10,4) NOT NULL,
    start_date DATE NOT NULL,
    provider VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
);

-- PRODUCT table: Product definitions
CREATE TABLE ar_costing.products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    external_id BIGINT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    name UNIQUE
);

-- RECIPE_VERSION table: Versioned recipes for products
CREATE TABLE ar_costing.recipe_versions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES ar_costing.products(id) ON DELETE CASCADE,
    version_label VARCHAR(50) NOT NULL,
    sale_price DECIMAL(10,4) NOT NULL CHECK (sale_price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (product_id, version_label)
);

-- RECIPE_LINE table: Lines within a recipe version, with cost snapshots
CREATE TABLE ar_costing.recipe_lines (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_version_id BIGINT NOT NULL REFERENCES ar_costing.recipe_versions(id) ON DELETE CASCADE,
    input_cost_version_id BIGINT NOT NULL REFERENCES ar_costing.input_cost_versions(id) ON DELETE RESTRICT,
    quantity DECIMAL(10,4) NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(recipe_version_id, input_cost_version_id) -- Prevent duplicate inputs in same recipe version
);

CREATE TABLE ar_costing.product_version_sets (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    set_name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE ar_costing.product_version_set_products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_version_set_id BIGINT NOT NULL REFERENCES ar_costing.product_version_sets(id) ON DELETE CASCADE,
    product_recipe_version_id BIGINT NOT NULL REFERENCES ar_costing.recipe_versions(id),
    UNIQUE (product_version_set_id, product_recipe_version_id)
);

CREATE TABLE ar_costing.product_sales_summary (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES ar_costing.products(id),
    recipe_version_id BIGINT NOT NULL REFERENCES ar_costing.recipe_versions(id),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    units_sold INTEGER NOT NULL CHECK (units_sold >= 0),
    total_revenue DECIMAL(14,4) NOT NULL CHECK (total_revenue >= 0),

    UNIQUE (product_id, recipe_version_id, period_start, period_end)
);


-- Indexes for performance
CREATE INDEX idx_inputs_unit_id ON ar_costing.inputs(unit_id);
CREATE INDEX idx_input_cost_versions_input_id ON ar_costing.input_cost_versions(input_id);
CREATE INDEX idx_input_cost_versions_latest ON ar_costing.input_cost_versions (input_id, id DESC);
CREATE UNIQUE INDEX idx_products_external_id ON ar_costing.products(external_id) WHERE external_id IS NOT NULL;
CREATE INDEX idx_recipe_versions_product_id ON ar_costing.recipe_versions(product_id);
CREATE INDEX idx_recipe_versions_latest ON ar_costing.recipe_versions (product_id, id DESC);
CREATE INDEX idx_recipe_lines_recipe_version_id ON ar_costing.recipe_lines(recipe_version_id);
CREATE INDEX idx_recipe_lines_input_version_id ON ar_costing.recipe_lines(input_cost_version_id);
CREATE INDEX idx_product_version_set_products_set ON ar_costing.product_version_set_products(product_version_set_id);
CREATE INDEX idx_product_sales_period ON ar_costing.product_sales_summary (period_start, period_end);
CREATE INDEX idx_product_sales_recipe ON ar_costing.product_sales_summary (recipe_version_id);