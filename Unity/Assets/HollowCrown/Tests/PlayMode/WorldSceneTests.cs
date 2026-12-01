using System.Collections;
using System.Linq;
using HollowCrown.Core;
using HollowCrown.Unity;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

public class WorldSceneTests
{
    [UnityTest]
    public IEnumerator DemoLoadsAndWalks()
    {
        yield return SceneManager.LoadSceneAsync("Migration");
        var view=Object.FindFirstObjectByType<WorldView>();
        Assert.IsNotNull(view);
        Assert.AreEqual(17,view.LoadedVersion);
        Assert.AreEqual(20,view.Snapshot["settlements"].Count());
        Assert.IsTrue(view.OpenDistrict());
        var world=view.Snapshot;
        var district=District.FromWorld(world,(string)world["hero"]["location"]);
        var b=district.Buildings.First();
        Assert.IsTrue(view.WalkTo(b.Id));
        float deadline=Time.realtimeSinceStartup+30f;
        while(view.IsMoving&&Time.realtimeSinceStartup<deadline)yield return null;
        Assert.IsFalse(view.IsMoving);
        Assert.AreEqual(b.Entrance.X,(int)view.Snapshot["hero"]["scene"]["x"]);
        Assert.AreEqual(b.Entrance.Y,(int)view.Snapshot["hero"]["scene"]["y"]);
        Assert.IsNotNull(Object.FindFirstObjectByType<Camera>());
        int day=(int)view.Snapshot["day"];
        Assert.IsTrue(view.Run("advance",new Newtonsoft.Json.Linq.JArray(1)));
        Assert.AreEqual(day+1,(int)view.Snapshot["day"]);
    }
}
