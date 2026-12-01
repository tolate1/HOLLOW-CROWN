using System;
using System.IO;
using System.Text;

namespace HollowCrown.Client
{
    public static class SaveStore
    {
        public const int MaxBytes=32*1024*1024;
        static readonly UTF8Encoding Utf8=new UTF8Encoding(false,true);
        public static string Read(string path)
        {
            using var stream=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.Read);
            if(stream.Length<=0||stream.Length>MaxBytes)throw new InvalidDataException("Недопустимый размер хроники");
            var bytes=new byte[(int)stream.Length];
            stream.ReadExactly(bytes);
            // Preserve compatibility with text saves created by tools that include a UTF-8 BOM.
            int offset=bytes.Length>=3&&bytes[0]==0xef&&bytes[1]==0xbb&&bytes[2]==0xbf?3:0;
            return Utf8.GetString(bytes,offset,bytes.Length-offset);
        }
        public static void Write(string path,string json)
        {
            if(string.IsNullOrWhiteSpace(json))throw new InvalidDataException("Пустая хроника");
            var bytes=Utf8.GetBytes(json);
            if(bytes.Length>MaxBytes)throw new InvalidDataException("Хроника слишком большая");
            var full=Path.GetFullPath(path);
            var temp=full+"."+Guid.NewGuid().ToString("N")+".tmp";
            try
            {
                using(var stream=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                {
                    stream.Write(bytes,0,bytes.Length);
                    stream.Flush(true);
                }
                // Same-directory replacement: readers see the previous or complete new save.
                File.Move(temp,full,true);
            }
            finally
            {
                if(File.Exists(temp))File.Delete(temp);
            }
        }
    }
}
