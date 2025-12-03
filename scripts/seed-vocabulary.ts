import 'dotenv/config'
import db from '../src/drizzle/db'
import { usersTable, vocabularyWords, wordsTable } from '../src/drizzle/schema'
import { seedCommonWords } from '../src/dat/words'
import { seedVocabularyForUser } from '../src/dat/vocabulary'

async function seedVocabulary(userId?: string) {
  try {
    console.log('Starting vocabulary seeding...')

    let user
    
    if (userId) {
      // Use provided user ID
      user = await db.query.usersTable.findFirst({
        where: (fields, operations) => {
          return operations.eq(fields.id, userId)
        }
      })
      
      if (!user) {
        console.error(`User with ID ${userId} not found in database.`)
        process.exit(1)
      }
    } else {
      // Get the first user (since there's only one user)
      const users = await db.query.usersTable.findMany()
      
      if (users.length === 0) {
        console.error('No users found in database.')
        console.error('Please either:')
        console.error('  1. Sign up/login to create a user via Clerk webhook')
        console.error('  2. Run the script with a user ID: npm run seed:vocabulary -- <user-id>')
        process.exit(1)
      }

      user = users[0]
    }
    
    console.log(`Found user: ${user.email} (${user.id})`)

    // First, ensure common words exist in the database
    console.log('Seeding common words...')
    await seedCommonWords()
    console.log('Common words seeded successfully')

    // Get all words from the database
    const allWords = await db.query.wordsTable.findMany()

    if (allWords.length === 0) {
      console.error('No words found in database after seeding.')
      process.exit(1)
    }

    console.log(`Found ${allWords.length} words in database`)

    // Take up to 100 words (or all if less than 100)
    const wordsToSeed = allWords.slice(0, 100)
    const wordIds = wordsToSeed.map(word => word.id)

    console.log(`Seeding ${wordsToSeed.length} words to user vocabulary...`)

    // Seed vocabulary for the user
    const result = await seedVocabularyForUser({ userId: user.id, wordIds })

    if (result.success) {
      console.log(`✅ Successfully seeded vocabulary!`)
      console.log(`   Added: ${result.added} words`)
      console.log(`   Message: ${result.message}`)
    } else {
      console.error(`❌ Failed to seed vocabulary: ${result.error}`)
      process.exit(1)
    }

    process.exit(0)
  } catch (error) {
    console.error('Error seeding vocabulary:', error)
    process.exit(1)
  }
}

// Get user ID from command line arguments if provided
const userId = process.argv[2]
seedVocabulary(userId)

