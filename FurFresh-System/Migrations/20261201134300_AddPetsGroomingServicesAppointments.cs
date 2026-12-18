using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261201134300_AddPetsGroomingServicesAppointments : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "GroomingServices",
            columns: table => new
            {
                ServiceId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                ServiceName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                ServiceFee = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                IsActive = table.Column<bool>(type: "bit", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_GroomingServices", x => x.ServiceId);
            });

        migrationBuilder.CreateTable(
            name: "Pets",
            columns: table => new
            {
                PetId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                UserId = table.Column<int>(type: "int", nullable: false),
                PetName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Breed = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                PetSize = table.Column<int>(type: "int", maxLength: 100, nullable: false),
                VaccinationStatus = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                IsArchived = table.Column<bool>(type: "bit", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Pets", x => x.PetId);
                table.ForeignKey(
                    name: "FK_Pets_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "UserId",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Appointments",
            columns: table => new
            {
                AppointmentId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                UserId = table.Column<int>(type: "int", nullable: false),
                PetId = table.Column<int>(type: "int", nullable: false),
                ServiceId = table.Column<int>(type: "int", nullable: false),
                BookingDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                BookingTime = table.Column<TimeSpan>(type: "time", nullable: false),
                BookingStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                ReferenceNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                PaymentProofUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                AdminRemarks = table.Column<string>(type: "nvarchar(max)", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Appointments", x => x.AppointmentId);
                table.ForeignKey(
                    name: "FK_Appointments_GroomingServices_ServiceId",
                    column: x => x.ServiceId,
                    principalTable: "GroomingServices",
                    principalColumn: "ServiceId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Appointments_Pets_PetId",
                    column: x => x.PetId,
                    principalTable: "Pets",
                    principalColumn: "PetId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Appointments_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "UserId",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Appointments_PetId",
            table: "Appointments",
            column: "PetId");

        migrationBuilder.CreateIndex(
            name: "IX_Appointments_ServiceId",
            table: "Appointments",
            column: "ServiceId");

        migrationBuilder.CreateIndex(
            name: "IX_Appointments_UserId",
            table: "Appointments",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Pets_UserId",
            table: "Pets",
            column: "UserId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Appointments");

        migrationBuilder.DropTable(
            name: "GroomingServices");

        migrationBuilder.DropTable(
            name: "Pets");
    }
}
