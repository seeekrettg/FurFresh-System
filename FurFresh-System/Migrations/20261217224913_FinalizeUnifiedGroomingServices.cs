using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261217224913_FinalizeUnifiedGroomingServices : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_AppointmentAddOn_Appointments_AppointmentId",
            table: "AppointmentAddOn");

        migrationBuilder.DropForeignKey(
            name: "FK_AppointmentAddOn_GroomingServices_ServiceId",
            table: "AppointmentAddOn");

        migrationBuilder.DropPrimaryKey(
            name: "PK_AppointmentAddOn",
            table: "AppointmentAddOn");

        migrationBuilder.RenameTable(
            name: "AppointmentAddOn",
            newName: "AppointmentAddOns");

        migrationBuilder.RenameIndex(
            name: "IX_AppointmentAddOn_ServiceId",
            table: "AppointmentAddOns",
            newName: "IX_AppointmentAddOns_ServiceId");

        migrationBuilder.RenameIndex(
            name: "IX_AppointmentAddOn_AppointmentId_ServiceId",
            table: "AppointmentAddOns",
            newName: "IX_AppointmentAddOns_AppointmentId_ServiceId");

        migrationBuilder.AddPrimaryKey(
            name: "PK_AppointmentAddOns",
            table: "AppointmentAddOns",
            column: "AppointmentAddOnId");

        migrationBuilder.AddForeignKey(
            name: "FK_AppointmentAddOns_Appointments_AppointmentId",
            table: "AppointmentAddOns",
            column: "AppointmentId",
            principalTable: "Appointments",
            principalColumn: "AppointmentId",
            onDelete: ReferentialAction.Restrict);

        migrationBuilder.AddForeignKey(
            name: "FK_AppointmentAddOns_GroomingServices_ServiceId",
            table: "AppointmentAddOns",
            column: "ServiceId",
            principalTable: "GroomingServices",
            principalColumn: "ServiceId",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_AppointmentAddOns_Appointments_AppointmentId",
            table: "AppointmentAddOns");

        migrationBuilder.DropForeignKey(
            name: "FK_AppointmentAddOns_GroomingServices_ServiceId",
            table: "AppointmentAddOns");

        migrationBuilder.DropPrimaryKey(
            name: "PK_AppointmentAddOns",
            table: "AppointmentAddOns");

        migrationBuilder.RenameTable(
            name: "AppointmentAddOns",
            newName: "AppointmentAddOn");

        migrationBuilder.RenameIndex(
            name: "IX_AppointmentAddOns_ServiceId",
            table: "AppointmentAddOn",
            newName: "IX_AppointmentAddOn_ServiceId");

        migrationBuilder.RenameIndex(
            name: "IX_AppointmentAddOns_AppointmentId_ServiceId",
            table: "AppointmentAddOn",
            newName: "IX_AppointmentAddOn_AppointmentId_ServiceId");

        migrationBuilder.AddPrimaryKey(
            name: "PK_AppointmentAddOn",
            table: "AppointmentAddOn",
            column: "AppointmentAddOnId");

        migrationBuilder.AddForeignKey(
            name: "FK_AppointmentAddOn_Appointments_AppointmentId",
            table: "AppointmentAddOn",
            column: "AppointmentId",
            principalTable: "Appointments",
            principalColumn: "AppointmentId",
            onDelete: ReferentialAction.Restrict);

        migrationBuilder.AddForeignKey(
            name: "FK_AppointmentAddOn_GroomingServices_ServiceId",
            table: "AppointmentAddOn",
            column: "ServiceId",
            principalTable: "GroomingServices",
            principalColumn: "ServiceId",
            onDelete: ReferentialAction.Restrict);
    }
}
