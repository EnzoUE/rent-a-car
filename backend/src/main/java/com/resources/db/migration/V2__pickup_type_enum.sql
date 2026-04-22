cat > ~/Desktop/projetos/rent_a_car/backend/src/main/resources/db/migration/V2__pickup_type_enum.sql << 'EOF'
CREATE TYPE pickup_type AS ENUM ('AIRPORT', 'TRAIN', 'BUS');

ALTER TABLE public_pickup_locations
ALTER COLUMN type TYPE pickup_type USING type::pickup_type;

ALTER TABLE public_pickup_locations
DROP COLUMN IF EXISTS icon;
EOF