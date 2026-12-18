using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261217224232_UnifyGroomingServicesAndAddOns : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "ServiceType",
            table: "GroomingServices",
            type: "nvarchar(20)",
            maxLength: 20,
            nullable: false,
            defaultValue: "");

        migrationBuilder.CreateTable(
            name: "AppointmentAddOn",
            columns: table => new
            {
                AppointmentAddOnId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                AppointmentId = table.Column<int>(type: "int", nullable: false),
                ServiceId = table.Column<int>(type: "int", nullable: false),
                AddOnName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                BookedPrice = table.Column<decimal>(type: "decimal(10,2)", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AppointmentAddOn", x => x.AppointmentAddOnId);
                table.ForeignKey(
                    name: "FK_AppointmentAddOn_Appointments_AppointmentId",
                    column: x => x.AppointmentId,
                    principalTable: "Appointments",
                    principalColumn: "AppointmentId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_AppointmentAddOn_GroomingServices_ServiceId",
                    column: x => x.ServiceId,
                    principalTable: "GroomingServices",
                    principalColumn: "ServiceId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_AppointmentAddOn_AppointmentId_ServiceId",
            table: "AppointmentAddOn",
            columns: new[] { "AppointmentId", "ServiceId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_AppointmentAddOn_ServiceId",
            table: "AppointmentAddOn",
            column: "ServiceId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "AppointmentAddOn");

        migrationBuilder.DropColumn(
            name: "ServiceType",
            table: "GroomingServices");
    }
}
