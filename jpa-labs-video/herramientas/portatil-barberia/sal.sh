cd /tmp/claude-0/s/882319485956/scratchpad/portatil
for l in es de; do printf "file 'tr_${l}_0000.mp4'\nfile 'tr_${l}_0150.mp4'\nfile 'tr_${l}_0331.mp4'\n" > l_$l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l_$l.txt -i musica.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 16 -maxrate 14M -bufsize 20M -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -r 30 -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.5:LRA=7 -ar 48000 -t 15 -movflags +faststart $l.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate:format=duration,size -of compact $l.mp4
ffmpeg -hide_banner -i $l.mp4 -vf blackdetect=d=0.03:pix_th=0.10 -af ebur128=peak=true -f null - 2>&1 | grep -E "black_|I: |Peak:" | tail -3; done
