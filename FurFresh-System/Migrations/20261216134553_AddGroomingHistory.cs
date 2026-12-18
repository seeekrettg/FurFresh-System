using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261216134553_AddGroomingHistory : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "GroomingHistories",
            columns: table => new
            {
                GroomingHistoryId = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                AppointmentId = table.Column<int>(type: "int", nullable: false),
                PetId = table.Column<int>(type: "int", nullable: false),
                ServiceId = table.Column<int>(type: "int", nullable: false),
                SessionDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                StaffNotes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_GroomingHistories", x => x.GroomingHistoryId);
                table.ForeignKey(
                    name: "FK_GroomingHistories_Appointments_AppointmentId",
                    column: x => x.AppointmentId,
                    principalTable: "Appointments",
                    principalColumn: "AppointmentId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_GroomingHistories_GroomingServices_ServiceId",
                    column: x => x.ServiceId,
                    principalTable: "GroomingServices",
                    principalColumn: "ServiceId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_GroomingHistories_Pets_PetId",
                    column: x => x.PetId,
                    principalTable: "Pets",
                    principalColumn: "PetId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_GroomingHistories_AppointmentId",
            table: "GroomingHistories",
            column: "AppointmentId",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_GroomingHistories_PetId",
            table: "GroomingHistories",
            column: "PetId");

        migrationBuilder.CreateIndex(
            name: "IX_GroomingHistories_ServiceId",
            table: "GroomingHistories",
            column: "ServiceId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "GroomingHistories");
    }
}
