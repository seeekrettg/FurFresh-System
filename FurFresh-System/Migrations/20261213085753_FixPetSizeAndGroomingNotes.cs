using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FurFresh_System.Migrations;

/// <inheritdoc />
public partial class _20261213085753_FixPetSizeAndGroomingNotes : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameColumn(
            name: "Notes",
            table: "Pets",
            newName: "GroomingNotes");

        migrationBuilder.AlterColumn<string>(
            name: "PetSize",
            table: "Pets",
            type: "nvarchar(100)",
            maxLength: 100,
            nullable: false,
            oldClrType: typeof(int),
            oldType: "int",
            oldMaxLength: 100);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameColumn(
            name: "GroomingNotes",
            table: "Pets",
            newName: "Notes");

        migrationBuilder.AlterColumn<int>(
            name: "PetSize",
            table: "Pets",
            type: "int",
            maxLength: 100,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "nvarchar(100)",
            oldMaxLength: 100);
    }
}
