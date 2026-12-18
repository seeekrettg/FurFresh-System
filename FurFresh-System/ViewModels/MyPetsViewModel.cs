using FurFresh_System.Models;

namespace FurFresh_System.ViewModels;

public record MyPetsViewModel(List<Pet> Pets, bool Archived, int OtherCount, HashSet<int> DeletableIds)
{
    public int ActiveCount => Archived ? OtherCount : Pets.Count;
    public int ArchivedCount => Archived ? Pets.Count : OtherCount;
}
