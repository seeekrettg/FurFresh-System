using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261217192333_AddPetTypeAndGroomingPricing : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "PetType",
            table: "Pets",
            type: "nvarchar(10)",
            maxLength: 10,
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<string>(
            name: "PetType",
            table: "GroomingServices",
            type: "nvarchar(10)",
            maxLength: 10,
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<decimal>(
            name: "BookedPrice",
            table: "Appointments",
            type: "decimal(10,2)",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "GroomingServicePrices",
            columns: table => new
            {
                PriceId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                ServiceId = table.Column<int>(type: "int", nullable: false),
                PetSize = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                Price = table.Column<decimal>(type: "decimal(10,2)", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_GroomingServicePrices", x => x.PriceId);
                table.ForeignKey(
                    name: "FK_GroomingServicePrices_GroomingServices_ServiceId",
                    column: x => x.ServiceId,
                    principalTable: "GroomingServices",
                    principalColumn: "ServiceId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_GroomingServicePrices_ServiceId_PetSize",
            table: "GroomingServicePrices",
            columns: new[] { "ServiceId", "PetSize" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "GroomingServicePrices");

        migrationBuilder.DropColumn(
            name: "PetType",
            table: "Pets");

        migrationBuilder.DropColumn(
            name: "PetType",
            table: "GroomingServices");

        migrationBuilder.DropColumn(
            name: "BookedPrice",
            table: "Appointments");
    }
}
