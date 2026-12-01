"""Restore exact managed dependencies and generate Unity assets. Run before opening Unity."""
from pathlib import Path
import subprocess, shutil
root = Path(__file__).resolve().parents[1]
subprocess.run(["node", str(root/"UnityCompatibility/bundle.cjs")], check=True, cwd=root)
subprocess.run(["dotnet", "build", str(root/"UnityCompatibility/Bridge.csproj"), "-c", "Release"], check=True, cwd=root)
src=root/"UnityCompatibility/bin/Release/netstandard2.1"
dest=root/"Unity/Assets/Plugins/Chronicle"
dest.mkdir(parents=True,exist_ok=True)
for name in ["HollowCrown.Compatibility.dll","Jint.dll","Acornima.dll"]:
    shutil.copy2(src/name,dest/name)
    print("Prepared",name)
