using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261218041559_AddAppointmentSpecialNote : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "SpecialNote",
            table: "Appointments",
            type: "nvarchar(500)",
            maxLength: 500,
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "SpecialNote",
            table: "Appointments");
    }
}
