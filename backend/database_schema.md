# Database Schema for Dynamic Costing System

## Overview
This document contains the complete PostgreSQL schema for the dynamic costing system with full historical versioning.

## Key Design Decisions
- **Versioning Strategy**: All changes create new version records instead of updating existing ones, ensuring immutability and historical traceability.
- **Cost Snapshots**: Recipe lines store unit cost snapshots at creation time to guarantee reproducible calculations.
- **Normalization**: Input names are normalized to handle variations from different sources.
- **Referential Integrity**: Foreign keys ensure data consistency.
- **Scalability**: UUID primary keys, indexes on key columns, and generated columns for calculations.
- **Auditing**: Created_at and updated_at timestamps on all tables.
- **Schema Organization**: All tables are placed in a dedicated 'ar_costing' schema to isolate the application data and improve organization in multi-tenant or complex databases.

## PostgreSQL Schema

```sql
-- Create ar_costing schema
CREATE SCHEMA ar_costing;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- UNITS table: Master list of units of measure
CREATE TABLE ar_costing.units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    symbol VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INPUT table: Core input definitions with normalized names
CREATE TABLE ar_costing.inputs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    normalized_name VARCHAR(255) NOT NULL UNIQUE,
    unit_id UUID NOT NULL REFERENCES ar_costing.units(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INPUT_COST_VERSION table: Versioned costs for each input (per purchase)
CREATE TABLE ar_costing.input_cost_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    input_id UUID NOT NULL REFERENCES ar_costing.inputs(id) ON DELETE CASCADE,
    version VARCHAR(4) NOT NULL, -- Format: YYMM (e.g., 2501)
    quantity_purchased DECIMAL(10,4) NOT NULL CHECK (quantity_purchased > 0),
    total_purchase_price DECIMAL(10,4) NOT NULL CHECK (total_purchase_price >= 0),
    unit_cost DECIMAL(10,4) GENERATED ALWAYS AS (total_purchase_price / quantity_purchased) STORED,
    start_date DATE NOT NULL,
    source VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(input_id, version) -- Ensure one version per input per period
);

-- PRODUCT table: Product definitions
CREATE TABLE ar_costing.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RECIPE_VERSION table: Versioned recipes for products
CREATE TABLE ar_costing.recipe_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES ar_costing.products(id) ON DELETE CASCADE,
    version VARCHAR(10) NOT NULL, -- Format: YYYY.MM.ITER (e.g., 2025.01.001)
    sale_price DECIMAL(10,4) NOT NULL CHECK (sale_price >= 0),
    total_cost DECIMAL(10,4) GENERATED ALWAYS AS (
        COALESCE((SELECT SUM(line_total_cost) FROM ar_costing.recipe_lines WHERE recipe_version_id = id), 0)
    ) STORED,
    margin_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN sale_price > 0 THEN
            ((sale_price - COALESCE((SELECT SUM(line_total_cost) FROM ar_costing.recipe_lines WHERE recipe_version_id = id), 0)) / sale_price) * 100
        ELSE 0 END
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(product_id, version) -- Ensure one version per product per iteration
);

-- RECIPE_LINE table: Lines within a recipe version, with cost snapshots
CREATE TABLE ar_costing.recipe_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_version_id UUID NOT NULL REFERENCES ar_costing.recipe_versions(id) ON DELETE CASCADE,
    input_id UUID NOT NULL REFERENCES ar_costing.inputs(id) ON DELETE CASCADE,
    quantity DECIMAL(10,4) NOT NULL CHECK (quantity > 0),
    unit_cost_snapshot DECIMAL(10,4) NOT NULL CHECK (unit_cost_snapshot >= 0),
    line_total_cost DECIMAL(10,4) GENERATED ALWAYS AS (quantity * unit_cost_snapshot) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(recipe_version_id, input_id) -- Prevent duplicate inputs in same recipe version
);

-- INPUT_MAPPING table: For mapping external source names to internal inputs
CREATE TABLE ar_costing.input_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_source_name VARCHAR(255) NOT NULL,
    sheets_source_name VARCHAR(255),
    input_id UUID REFERENCES ar_costing.inputs(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'validated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(external_source_name, sheets_source_name) -- Ensure unique mappings
);

-- Indexes for performance
CREATE INDEX idx_units_name ON ar_costing.units(name);
CREATE INDEX idx_units_symbol ON ar_costing.units(symbol);
CREATE INDEX idx_input_cost_versions_input_id ON ar_costing.input_cost_versions(input_id);
CREATE INDEX idx_input_cost_versions_version ON ar_costing.input_cost_versions(version);
CREATE INDEX idx_recipe_versions_product_id ON ar_costing.recipe_versions(product_id);
CREATE INDEX idx_recipe_versions_version ON ar_costing.recipe_versions(version);
CREATE INDEX idx_recipe_lines_recipe_version_id ON ar_costing.recipe_lines(recipe_version_id);
CREATE INDEX idx_recipe_lines_input_id ON ar_costing.recipe_lines(input_id);
CREATE INDEX idx_input_mappings_input_id ON ar_costing.input_mappings(input_id);
CREATE INDEX idx_input_mappings_status ON ar_costing.input_mappings(status);