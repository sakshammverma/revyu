# enc.sh <framesdir> <start> <name> <w> <crf> [vf]
FF=/c/Archieve/ffmpeg-7.0.2-essentials_build/bin/ffmpeg.exe; O="D:/New folder/frontend/public/film"; G="${6:-eq=brightness=0.03:contrast=1.08:saturation=1.12}"
"$FF" -y -v error -framerate 24 -start_number $2 -i D:/tmp/render/$1/f_%04d.png -vf "$G,scale=$4:-2:flags=lanczos,format=yuv420p" -c:v libx264 -preset veryslow -crf $5 -profile:v high -movflags +faststart "$O/$3.mp4"
last=$(ls /d/tmp/render/$1 | tail -1); "$FF" -y -v error -i D:/tmp/render/$1/$last -vf "$G,scale=$4:-2:flags=lanczos" -c:v libwebp -quality 82 "$O/$3.webp"
first=$(ls /d/tmp/render/$1 | head -1); "$FF" -y -v error -i D:/tmp/render/$1/$first -vf "$G,scale=$4:-2:flags=lanczos" -c:v libwebp -quality 78 "$O/$3-first.webp"
ls -la "$O"/$3*
