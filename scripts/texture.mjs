import sharp from 'sharp'
const [file,width,quality]=process.argv.slice(2)
const output=await sharp(file).resize({width:Number(width),kernel:'lanczos3'}).jpeg({quality:Number(quality),chromaSubsampling:'4:4:4'}).toBuffer()
process.stdout.write(output)
