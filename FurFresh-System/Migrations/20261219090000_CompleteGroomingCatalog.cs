using FurFresh_System.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace FurFresh_System.Migrations;

// Upgrade older partial catalogs once. Subsequent admin edits, including removed
// size prices, must survive restarts. Empty catalogs use the regular startup seed.
[DbContext(typeof(AppDbContext))]
[Migration("20261219090000_CompleteGroomingCatalog")]
public class CompleteGroomingCatalog : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            IF NOT EXISTS (SELECT 1 FROM GroomingServices) RETURN;

            DECLARE @defaults TABLE (
                ServiceName nvarchar(100), PetType nvarchar(10), ServiceType nvarchar(20),
                Small int, Medium int, Large int, XL int, XXL int
            );
            INSERT INTO @defaults VALUES
                ('Essential Care', 'Dog', 'Package', 425, 550, 720, 935, 1105),
                ('Complete Care', 'Dog', 'Package', 550, 680, 890, 1150, 1360),
                ('Deluxe Care', 'Dog', 'Package', 720, 890, 1150, 1400, 1615),
                ('Essential Care', 'Cat', 'Package', 425, 550, 640, NULL, NULL),
                ('Complete Care', 'Cat', 'Package', 550, 680, 810, NULL, NULL),
                ('Deluxe Care', 'Cat', 'Package', 720, 890, 1020, NULL, NULL),
                ('Dematting', 'Both', 'AddOn', 200, 300, 400, NULL, NULL),
                ('Deshedding', 'Both', 'AddOn', 150, 200, 300, NULL, NULL),
                ('Tear Stain Wipe', 'Both', 'AddOn', 100, 100, 100, NULL, NULL),
                ('Whitening Shampoo', 'Both', 'AddOn', 150, 150, 150, NULL, NULL),
                ('Teeth Brushing', 'Both', 'AddOn', 150, 150, 150, NULL, NULL),
                ('Anal Sac', 'Both', 'AddOn', 200, 200, 200, NULL, NULL),
                ('Nail Filing', 'Both', 'AddOn', 150, 150, 150, NULL, NULL),
                ('Medicated Bath', 'Both', 'AddOn', 250, 250, 250, NULL, NULL);

            -- The original ServiceType migration left older rows unclassified.
            -- Only classify an unambiguous default, keeping its ID and prices.
            UPDATE s SET ServiceType = d.ServiceType
            FROM GroomingServices s
            JOIN @defaults d ON d.ServiceName = s.ServiceName AND d.PetType = s.PetType
            WHERE s.ServiceType = '' AND s.IsActive = 1 AND NOT EXISTS (
                SELECT 1 FROM GroomingServices other
                WHERE other.ServiceName = s.ServiceName AND other.PetType = s.PetType
                  AND other.ServiceId <> s.ServiceId
            );

            INSERT INTO GroomingServices (ServiceName, PetType, ServiceType, ServiceFee, IsActive)
            SELECT d.ServiceName, d.PetType, d.ServiceType, d.Small, 1
            FROM @defaults d
            WHERE NOT EXISTS (
                SELECT 1 FROM GroomingServices s
                WHERE s.ServiceName = d.ServiceName AND s.PetType = d.PetType
                  AND s.ServiceType IN ('', d.ServiceType)
            );

            INSERT INTO GroomingServicePrices (ServiceId, PetSize, Price)
            SELECT s.ServiceId, v.PetSize, v.Price
            FROM @defaults d
            JOIN GroomingServices s ON s.ServiceName = d.ServiceName
                AND s.PetType = d.PetType AND s.ServiceType = d.ServiceType
            CROSS APPLY (VALUES ('Small', d.Small), ('Medium', d.Medium),
                ('Large', d.Large), ('XL', d.XL), ('XXL', d.XXL)) v(PetSize, Price)
            WHERE s.IsActive = 1 AND v.Price IS NOT NULL AND NOT EXISTS (
                SELECT 1 FROM GroomingServicePrices p
                WHERE p.ServiceId = s.ServiceId AND p.PetSize = v.PetSize
            );
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Catalog entries can already be linked to appointments. Preserve them.
    }
}
