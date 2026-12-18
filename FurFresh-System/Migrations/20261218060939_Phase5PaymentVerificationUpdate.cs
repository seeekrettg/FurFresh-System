using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261218060939_Phase5PaymentVerificationUpdate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "PaymentVerifiedAt",
            table: "Appointments",
            type: "datetime2",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "PaymentVerifiedBy",
            table: "Appointments",
            type: "int",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "PaymentVerifiedAt",
            table: "Appointments");

        migrationBuilder.DropColumn(
            name: "PaymentVerifiedBy",
            table: "Appointments");
    }
}
